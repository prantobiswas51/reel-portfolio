# Deploying to a Linux VPS

A push to `main` runs the checks, then connects to your server over SSH and runs
`deploy/deploy.sh`. These steps assume Ubuntu or Debian. Replace `example.com`
with your own domain.

**This repository is public.** Never commit `.env`, SSH keys, passwords or your
server's address.

## 1. Install the software on the server

Install Git, curl, Nginx, PostgreSQL, and Node.js 22.18 or newer. Install Node.js
system-wide (not with nvm), so that the service can find it at `/usr/bin/npm`.
Check with `node -v` and `command -v npm`.

## 2. Create the user, database and folders

```bash
sudo adduser --disabled-password --gecos "" deploy

# Asks you to type a new database password. Save it for .env.
sudo -u postgres createuser --pwprompt portfolio
sudo -u postgres createdb --owner portfolio portfolio

sudo install -d -o deploy -g deploy /var/www/portfolio /var/lib/portfolio/uploads
sudo -u deploy git clone https://github.com/prantobiswas51/reel-portfolio.git /var/www/portfolio
```

## 3. Create `.env` on the server

```bash
cd /var/www/portfolio
sudo -u deploy cp .env.example .env
sudo -u deploy nano .env
sudo chmod 600 .env
```

Set:

- `DATABASE_URL=postgres://portfolio:YOUR_DB_PASSWORD@localhost:5432/portfolio`
- `ADMIN_PASSWORD=` a long random password, different from your local one.
  `openssl rand -base64 24` makes one. The code is public, so the password is
  what protects the admin panel.
- `PORT=4000`
- `UPLOAD_DIR=/var/lib/portfolio/uploads` keeps videos outside the code folder.

## 4. Set up the service

### Option A: PM2 (if you already use it)

Run these as the user that owns the app folder, from inside it. The deploy script finds `node`, `npm` and `pm2` through nvm, so nothing else is needed.

```bash
pm2 start deploy/ecosystem.config.cjs
pm2 save
```

If you tried the systemd service first, remove it so it stops crash-looping:

```bash
sudo systemctl disable --now portfolio
sudo rm /etc/systemd/system/portfolio.service
sudo systemctl daemon-reload
```

Restart only this app later with `pm2 restart portfolio`. Avoid `pm2 restart all`, which restarts your other apps too.

Check it: `curl http://127.0.0.1:4044/api/content` (use your own port from `.env`).

For GitHub deploys, set `SSH_USER` to this same user and `APP_DIR` to the app folder (for example `/var/www/bongomaker/pranto`). No sudo rule is needed.

### Option B: systemd

```bash
sudo cp deploy/portfolio.service /etc/systemd/system/portfolio.service
sudo systemctl daemon-reload
sudo systemctl enable portfolio
```

The service file runs `/usr/bin/npm`. If Node was installed with nvm, change that path first (`which npm`), or use PM2.

Let the `deploy` user restart this one service, and nothing else:

```bash
echo 'deploy ALL=(root) NOPASSWD: /usr/bin/systemctl restart portfolio' | sudo tee /etc/sudoers.d/portfolio
sudo chmod 440 /etc/sudoers.d/portfolio
sudo visudo -c
```

Run the first deploy by hand:

```bash
sudo -u deploy -H bash /var/www/portfolio/deploy/deploy.sh
```

## 5. Set up Nginx and HTTPS

Point your domain's DNS at the server first.

```bash
sudo cp deploy/nginx.conf /etc/nginx/sites-available/portfolio
sudo nano /etc/nginx/sites-available/portfolio   # set your domain
sudo ln -s /etc/nginx/sites-available/portfolio /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d example.com
```

In your firewall, allow SSH and ports 80 and 443. Do not open 5432 or 4000.

## 6. Give GitHub access to the server

On your own computer, make a key used only for deployment, with no passphrase.
Save it **outside** the project folder:

```bash
ssh-keygen -t ed25519 -f ~/.ssh/portfolio_deploy -C "github-deploy"
```

Add the contents of `portfolio_deploy.pub` to
`/home/deploy/.ssh/authorized_keys` on the server (folder mode 700, file mode
600, both owned by `deploy`).

Get the server's host key:

```bash
ssh-keyscan -p 22 example.com
```

Before trusting that output, compare its fingerprint (`ssh-keygen -lf` on the
output) with the one shown on the server itself by
`ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub`.

In your GitHub repository, open **Settings → Environments → New environment**,
name it `production`, limit its deployment branches to `main`, and add these
**environment secrets**:

| Secret            | Value                                            |
| ----------------- | ------------------------------------------------ |
| `SSH_HOST`        | Server IP address or domain (as used in keyscan) |
| `SSH_PORT`        | SSH port, usually `22`                           |
| `SSH_USER`        | `deploy`                                         |
| `SSH_PRIVATE_KEY` | Entire contents of `portfolio_deploy`            |
| `SSH_KNOWN_HOSTS` | The verified `ssh-keyscan` output                |
| `APP_DIR`         | `/var/www/portfolio`                             |

Your database and admin passwords stay in the server's `.env`. GitHub does not
need them.

## 7. Turn on automatic deploys

Under **Settings → Secrets and variables → Actions → Variables**, add the
repository variable `DEPLOY_ENABLED` with the value `true`. Until then, pushes
run the checks only. To deploy without a new commit, open **Actions → CI and
deploy → Run workflow**.

Also protect the `main` branch (**Settings → Rules**): whoever can push to it can
run code on your server.

## Good to know

- The site can be briefly unavailable during a deploy, while packages are
  reinstalled and the front ends are rebuilt.
- There is no automatic rollback. To undo a bad release, `git revert` the commit
  and push.
- `npm run db:setup` creates missing tables only. A later change to an existing
  table needs its own migration.
- Back up both the database (`pg_dump portfolio`) and
  `/var/lib/portfolio/uploads`.
- Logs: `journalctl -u portfolio -f`
