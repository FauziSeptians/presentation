# Panduan Migrasi Deployment ke Mini PC (k3s + Tailscale + Cloudflare Tunnel)

Dokumentasi ini adalah panduan standar untuk memigrasikan repository aplikasi ke server **Mini PC** berbasis **k3s**, menggunakan **Tailscale** untuk jalur private (CI/CD, SSH, monitoring) dan **Cloudflare Tunnel (`cloudflared`)** untuk jalur publik.

---

## Arsitektur

```text
[Jalur Private / Admin & CI/CD]
GitHub Actions ──(Tailscale OAuth tag:ci)──▶ Tailnet ──▶ Mini PC (tag:server) ──▶ k3s (kubectl apply & rollout)
Laptop Admin   ──(Tailscale + SSH Tunnel 6443)───────────────────────────────────▶ Headlamp UI (127.0.0.1:6443)

[Jalur Publik]
Browser User ──(HTTPS)──▶ Cloudflare Edge ──▶ cloudflared (Pod di k3s ns: cloudflare) ──▶ http://<service>.<namespace>.svc.cluster.local:<port>
```

Keuntungan arsitektur ini:
- **Tanpa Public IP & tanpa port-forwarding router** (aman dari CGNAT ISP).
- **Semua berjalan di dalam k3s** (host OS Mini PC tetap bersih).
- **1 `cloudflared` global** untuk semua project/repository di cluster.

---

## Bagian 1: Setup Global di Mini PC (Cukup 1x untuk Semua Repo)

### 1.1 Tailscale ACL & Tagging
Buka **Tailscale Admin Console → Access Controls (JSON Editor)**:

1. Daftarkan `tag:ci` (untuk GitHub Actions) dan `tag:server` (untuk Mini PC) pada `tagOwners`:
   ```json
   "tagOwners": {
     "tag:ci":     ["autogroup:admin"],
     "tag:server": ["autogroup:admin"]
   }
   ```
2. Tambahkan aturan `"ssh"` agar GitHub Actions (`tag:ci`) diizinkan SSH ke Mini PC (`tag:server`) tanpa verifikasi interaktif (`accept`):
   ```json
   "ssh": [
     {
       "action": "check",
       "src":    ["autogroup:member"],
       "dst":    ["autogroup:self", "tag:server"],
       "users":  ["autogroup:nonroot", "root"]
     },
     {
       "action": "accept",
       "src":    ["tag:ci"],
       "dst":    ["tag:server"],
       "users":  ["autogroup:nonroot", "root"]
     }
   ]
   ```
   > **Catatan:** Pada blok `"ssh"`, field `"dst"` **tidak** menerima IP atau `*`. Jika `"src"` berupa tag (`tag:ci`), maka `"dst"` wajib berupa tag juga (`tag:server`).

3. Pasang tag `tag:server` ke Mini PC:
   - Buka tab **Machines** → klik `...` pada Mini PC → **Edit ACL tags** → centang **`tag:server`** → **Save**.

4. Buat **OAuth Client** untuk GitHub Actions:
   - Buka **Settings → OAuth clients → Generate OAuth client**.
   - Beri scope **Auth Keys (`Write`)** dan pilih tag **`tag:ci`**.
   - Simpan **Client ID** (`TS_OAUTH_CLIENT_ID`) dan **Client Secret** (`TS_OAUTH_SECRET`).

### 1.2 SSH Key untuk CI/CD
Jalankan di Mini PC pada user yang akan dipakai CI (`SERVER_USER`):
```bash
ssh-keygen -t ed25519 -C "github-actions-k3s" -f ~/.ssh/github_actions_ed25519 -N ""
mkdir -p ~/.ssh && chmod 700 ~/.ssh
cat ~/.ssh/github_actions_ed25519.pub >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys
cat ~/.ssh/github_actions_ed25519
```
Copy seluruh output private key ke GitHub Secret `SERVER_SSH_KEY`, lalu file private key di Mini PC boleh dihapus (`rm ~/.ssh/github_actions_ed25519`).

### 1.3 Setup Cloudflare Tunnel Global di k3s
Cukup dibuat **1 kali** di namespace `cloudflare` untuk melayani seluruh project di k3s:

1. Buka **Cloudflare Zero Trust → Networks → Tunnels → Create a tunnel → Cloudflared**.
2. Ambil token tunnel-nya (teks berawalan `eyJhIjoi...`, **tanpa** `cloudflared tunnel run --token`).
3. Jalankan di Mini PC:
   ```bash
   kubectl create namespace cloudflare

   read -p "Paste token (eyJhIjoi...): " CF_TOKEN
   kubectl create secret generic cloudflared-token -n cloudflare --from-literal=token="$CF_TOKEN"

   kubectl apply -f - << 'EOF'
   apiVersion: apps/v1
   kind: Deployment
   metadata:
     name: cloudflared
     namespace: cloudflare
   spec:
     replicas: 1
     selector:
       matchLabels:
         app: cloudflared
     template:
       metadata:
         labels:
           app: cloudflared
       spec:
         containers:
           - name: cloudflared
             image: cloudflare/cloudflared:latest
             args: ["tunnel", "--no-autoupdate", "run"]
             env:
               - name: TUNNEL_TOKEN
                 valueFrom:
                   secretKeyRef:
                     name: cloudflared-token
                     key: token
             resources:
               requests:
                 memory: "64Mi"
                 cpu: "50m"
               limits:
                 memory: "128Mi"
                 cpu: "150m"
   EOF
   ```
4. Verifikasi status tunnel:
   ```bash
   kubectl get pods -n cloudflare
   kubectl logs -n cloudflare deployment/cloudflared --tail=20
   ```

### 1.4 Monitoring UI Cluster dengan Headlamp (Opsional, Gratis & Open-Source)
1. Install Headlamp di Windows:
   ```powershell
   winget install Headlamp.Headlamp
   ```
2. Buka SSH Tunnel dari PowerShell laptop (tanpa perlu buka port `6443` di firewall Mini PC):
   ```powershell
   ssh -N -L 6443:127.0.0.1:6443 <SERVER_USER>@<IP_TAILSCALE_MINIPC>
   ```
3. Ambil isi `/etc/rancher/k3s/k3s.yaml` dari Mini PC dan load ke Headlamp dengan `server: https://127.0.0.1:6443`.

---

## Bagian 2: Checklist Migrasi Per-Repository

Setiap memigrasikan repo baru ke Mini PC k3s, lakukan 4 langkah berikut:

### Langkah 1: Siapkan Manifest Kubernetes (`k8s/deployment.yml`)
- Buat **`Namespace`** khusus per project agar resource rapi.
- Pilih **`StatefulSet`** jika ingin nama pod tetap dan tidak random (misal `<nama-app>-0`), atau **`Deployment`** jika ingin zero-downtime rolling update.
- Definisikan **`Service`** (`ClusterIP` sudah cukup jika hanya lewat Cloudflare Tunnel, atau `NodePort` jika butuh akses langsung via IP Tailscale).

Contoh template (`StatefulSet` + `Service`):
```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: <NAMA_NAMESPACE>
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: <NAMA_APP>
  namespace: <NAMA_NAMESPACE>
spec:
  serviceName: <NAMA_SERVICE>
  replicas: 1
  selector:
    matchLabels:
      app: <NAMA_APP>
  template:
    metadata:
      labels:
        app: <NAMA_APP>
    spec:
      containers:
        - name: <NAMA_APP>
          image: <DOCKER_USERNAME>/<NAMA_IMAGE>:latest
          ports:
            - containerPort: 3000
          resources:
            requests:
              memory: '256Mi'
              cpu: '100m'
            limits:
              memory: '512Mi'
              cpu: '250m'
          imagePullPolicy: Always
---
apiVersion: v1
kind: Service
metadata:
  name: <NAMA_SERVICE>
  namespace: <NAMA_NAMESPACE>
spec:
  type: ClusterIP
  selector:
    app: <NAMA_APP>
  ports:
    - port: 5000
      targetPort: 3000
```

### Langkah 2: Update GitHub Actions Workflow (`.github/workflows/deploy.yml`)
Poin penting saat migrasi dari Minikube/VPS lama:
- Tambahkan `tailscale/github-action@v3` sebelum step SSH/SCP.
- Gunakan **`ssh` dan `scp` native** di runner (hindari Docker-based action seperti `appleboy/ssh-action` karena sering terkendala routing interface Tailscale).
- Hapus perintah `minikube` dan `docker pull`; k3s otomatis pull image via `containerd`.

Contoh snippet deploy di `.github/workflows/deploy.yml`:
```yaml
      - name: Connect to Tailscale
        uses: tailscale/github-action@v3
        with:
          oauth-client-id: ${{ secrets.TS_OAUTH_CLIENT_ID }}
          oauth-secret: ${{ secrets.TS_OAUTH_SECRET }}
          tags: tag:ci

      - name: Setup SSH
        run: |
          mkdir -p ~/.ssh
          printf '%s\n' "${{ secrets.SERVER_SSH_KEY }}" > ~/.ssh/id_ed25519
          chmod 600 ~/.ssh/id_ed25519

      - name: Copy K8s Manifest to Mini PC
        run: |
          ssh -o StrictHostKeyChecking=no -o ConnectTimeout=30 ${{ secrets.SERVER_USER }}@${{ secrets.SERVER_HOST }} "mkdir -p ~/deployments/<NAMA_APP>/k8s"
          scp -o StrictHostKeyChecking=no k8s/deployment.yml ${{ secrets.SERVER_USER }}@${{ secrets.SERVER_HOST }}:~/deployments/<NAMA_APP>/k8s/deployment.yml

      - name: Deploy to k3s via SSH
        run: |
          ssh -o StrictHostKeyChecking=no -o ConnectTimeout=30 ${{ secrets.SERVER_USER }}@${{ secrets.SERVER_HOST }} << 'EOF'
            set -e
            export KUBECONFIG="${KUBECONFIG:-$HOME/.kube/config}"
            if [ ! -r "$KUBECONFIG" ] && [ -r /etc/rancher/k3s/k3s.yaml ]; then
              export KUBECONFIG=/etc/rancher/k3s/k3s.yaml
            fi

            kubectl apply -f ~/deployments/<NAMA_APP>/k8s/deployment.yml
            kubectl rollout restart statefulset/<NAMA_APP> -n <NAMA_NAMESPACE>
            kubectl rollout status statefulset/<NAMA_APP> -n <NAMA_NAMESPACE> --timeout=180s
          EOF
```
> **Tips:** Gunakan folder target unik per project (`~/deployments/<NAMA_APP>/k8s/`) agar manifest antar-repo tidak saling menimpa di Mini PC.

### Langkah 3: Isi GitHub Repository Secrets
Pastikan secret berikut ada di repo baru (`Settings → Secrets and variables → Actions`):
- `TS_OAUTH_CLIENT_ID` & `TS_OAUTH_SECRET` *(sama untuk semua repo)*
- `SERVER_HOST` *(IP Tailscale Mini PC, misal `100.x.y.z`)*
- `SERVER_USER` & `SERVER_SSH_KEY`
- `DOCKER_USERNAME` & `DOCKER_PASSWORD`
- Environment variables aplikasi (misal `NEXT_PUBLIC_*`, dll.)

### Langkah 4: Daftarkan Domain di Cloudflare Zero Trust
Buka **Cloudflare Zero Trust → Networks → Tunnels → pilih tunnel → Public Hostname → Add a public hostname**:
- **Subdomain / Domain:** sesuai kebutuhan repo baru
- **Service Type:** `HTTP`
- **URL:**
  ```text
  <NAMA_SERVICE>.<NAMA_NAMESPACE>.svc.cluster.local:<SERVICE_PORT>
  ```
  *(Contoh: `portofolio-fauzi-service.portfolio.svc.cluster.local:5000`)*

---

## Bagian 3: Troubleshooting Cepat

| Masalah | Penyebab | Solusi |
| :--- | :--- | :--- |
| `requested tags [tag:ci] are invalid or not permitted` | `tag:ci` belum ada di `tagOwners` ACL Tailscale atau OAuth client belum punya tag | Daftarkan `"tag:ci": ["autogroup:admin"]` di `tagOwners` dan pastikan OAuth client memakai `tag:ci` |
| `tailnet policy does not permit you to SSH to this node` | Tailscale SSH aktif tapi rule `"ssh"` belum mengizinkan `tag:ci` | Tambahkan rule `accept` dari `tag:ci` ke `tag:server` di blok `"ssh"` ACL |
| `Error: invalid dst` saat edit ACL `"ssh"` | `"dst"` diisi IP/wildcard `*` | Gunakan tag (`"tag:server"`) pada `"dst"` dan pasang tag tersebut ke Mini PC |
| `kubectl get pods` terlihat kosong | Lupa menyertakan flag `-n <namespace>` | Gunakan `kubectl get all -n <namespace>` atau `kubectl get pods -A` |
| `Provided Tunnel token is not valid` di pod `cloudflared` | Token terpotong atau ikut teks perintah `cloudflared tunnel run --token` | Isi secret hanya dengan string token `eyJhIjoi...` |
| `Bad Gateway` di Headlamp | Port `6443` tidak tembus langsung | Jalankan SSH tunnel `ssh -N -L 6443:127.0.0.1:6443 <user>@<ip-tailscale>` dan arahkan Headlamp ke `127.0.0.1:6443` |

---

## Bagian 4: Setup Database Terpusat (PostgreSQL Best Practice di k3s)

Untuk menghemat RAM Mini PC, gunakan **1 instance PostgreSQL terpusat** di namespace `database`, lalu buat **database & user terpisah** untuk masing-masing project.

### Prinsip Best Practice
- **Private Only (`ClusterIP`):** Jangan pernah expose Postgres ke Cloudflare Tunnel atau `NodePort` publik.
- **Data Persisten (`StatefulSet` + `local-path`):** Gunakan `volumeClaimTemplates` dengan `storageClassName: local-path` bawaan k3s agar data tidak hilang saat pod restart.
- **Credential Aman:** Password root Postgres disimpan di Kubernetes `Secret`.
- **Isolasi Per Project:** Tiap aplikasi memakai `DATABASE` dan `USER` masing-masing (bukan user `postgres` superuser).

### 4.1 Deploy PostgreSQL di Mini PC (1x Setup)
```bash
# 1. Buat namespace database
kubectl create namespace database

# 2. Simpan password superuser postgres di Secret (jangan gunakan password lemah)
read -s -p "Masukkan password superuser postgres: " PG_PASS && echo
kubectl create secret generic postgres-secret -n database --from-literal=POSTGRES_PASSWORD="$PG_PASS"

# 3. Deploy StatefulSet + Service ClusterIP
kubectl apply -f - << 'EOF'
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: postgres
  namespace: database
spec:
  serviceName: postgres-service
  replicas: 1
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      containers:
        - name: postgres
          image: postgres:16-alpine
          ports:
            - containerPort: 5432
              name: postgres
          env:
            - name: POSTGRES_USER
              value: postgres
            - name: POSTGRES_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: postgres-secret
                  key: POSTGRES_PASSWORD
            - name: PGDATA
              value: /var/lib/postgresql/data/pgdata
          volumeMounts:
            - name: postgres-data
              mountPath: /var/lib/postgresql/data
          readinessProbe:
            exec:
              command: ["pg_isready", "-U", "postgres"]
            initialDelaySeconds: 5
            periodSeconds: 10
          livenessProbe:
            exec:
              command: ["pg_isready", "-U", "postgres"]
            initialDelaySeconds: 15
            periodSeconds: 20
          resources:
            requests:
              memory: "256Mi"
              cpu: "100m"
            limits:
              memory: "512Mi"
              cpu: "500m"
  volumeClaimTemplates:
    - metadata:
        name: postgres-data
      spec:
        accessModes: ["ReadWriteOnce"]
        storageClassName: local-path
        resources:
          requests:
            storage: 10Gi
---
apiVersion: v1
kind: Service
metadata:
  name: postgres-service
  namespace: database
spec:
  type: ClusterIP
  selector:
    app: postgres
  ports:
    - port: 5432
      targetPort: 5432
EOF
```

### 4.2 Buat Database & User Baru Per-Project
Masuk ke shell `psql` di pod Postgres:
```bash
kubectl exec -it -n database statefulset/postgres -- psql -U postgres
```
Lalu jalankan SQL ini untuk setiap project baru:
```sql
CREATE USER user_app1 WITH PASSWORD 'password_kuat_app1';
CREATE DATABASE db_app1 OWNER user_app1;
GRANT ALL PRIVILEGES ON DATABASE db_app1 TO user_app1;
```

### 4.3 Connection String untuk Aplikasi di k3s
Di environment aplikasi (namespace mana pun di k3s), gunakan DNS internal:
```text
DATABASE_URL=postgresql://user_app1:password_kuat_app1@postgres-service.database.svc.cluster.local:5432/db_app1
```

### 4.4 Akses dari Laptop (DBeaver / TablePlus / pgAdmin)
Cukup forward port secara lokal lewat kubeconfig (yang sudah lewat Tailscale + SSH Tunnel):
```bash
kubectl port-forward -n database svc/postgres-service 5432:5432
```
Lalu di DBeaver/TablePlus connect ke **`127.0.0.1:5432`** (100% private tanpa membuka port ke internet).

