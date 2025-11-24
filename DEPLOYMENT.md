# Deployment Guide for Comment Extractor

This guide covers multiple deployment options for the Comment Extractor web application.

## Table of Contents
1. [Vercel (Recommended - Free & Easy)](#vercel)
2. [Render (Free Tier Available)](#render)
3. [Railway (Free Tier Available)](#railway)
4. [Netlify (Free Tier)](#netlify)
5. [Heroku (Paid)](#heroku)
6. [DigitalOcean App Platform](#digitalocean)
7. [Self-Hosting with VPS](#self-hosting)

---

## Vercel (Recommended - Free & Easy)

Vercel is the easiest option for deploying Node.js apps with automatic deployments from GitHub.

### Steps:

1. **Install Vercel CLI** (optional, you can also use the web interface):
   ```bash
   npm install -g vercel
   ```

2. **Create `vercel.json` configuration file**:
   ```json
   {
     "version": 2,
     "builds": [
       {
         "src": "server.js",
         "use": "@vercel/node"
       }
     ],
     "routes": [
       {
         "src": "/(.*)",
         "dest": "server.js"
       }
     ]
   }
   ```

3. **Deploy via GitHub**:
   - Go to [vercel.com](https://vercel.com)
   - Sign up/login with GitHub
   - Click "New Project"
   - Import your `comment-extractor` repository
   - Vercel will auto-detect settings
   - Click "Deploy"

4. **Environment Variables** (if needed):
   - Go to Project Settings → Environment Variables
   - Add any API keys or tokens

**Pros**: Free, automatic deployments, custom domains, SSL included
**Cons**: Serverless functions have execution time limits

---

## Render (Free Tier Available)

Render offers free hosting with automatic deployments.

### Steps:

1. **Create `render.yaml`** (optional):
   ```yaml
   services:
     - type: web
       name: comment-extractor
       env: node
       buildCommand: npm install
       startCommand: npm start
       envVars:
         - key: NODE_ENV
           value: production
   ```

2. **Deploy via Render Dashboard**:
   - Go to [render.com](https://render.com)
   - Sign up/login with GitHub
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Select `comment-extractor`
   - Configure:
     - **Name**: comment-extractor
     - **Environment**: Node
     - **Build Command**: `npm install`
     - **Start Command**: `npm start`
     - **Plan**: Free
   - Click "Create Web Service"

3. **Environment Variables**:
   - Go to Environment tab
   - Add any required variables

**Pros**: Free tier, automatic deployments, persistent disks
**Cons**: Free tier spins down after inactivity (15 min cold start)

---

## Railway (Free Tier Available)

Railway provides easy deployment with a generous free tier.

### Steps:

1. **Install Railway CLI** (optional):
   ```bash
   npm install -g @railway/cli
   railway login
   ```

2. **Deploy via Railway Dashboard**:
   - Go to [railway.app](https://railway.app)
   - Sign up/login with GitHub
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose `comment-extractor`
   - Railway auto-detects Node.js
   - Add start command: `npm start`

3. **Configure**:
   - Railway will automatically detect `package.json`
   - Set PORT environment variable (Railway provides this automatically)
   - Add any other environment variables

**Pros**: Free tier with $5 credit, easy setup, good performance
**Cons**: Free tier has usage limits

---

## Netlify (Free Tier)

Netlify is great for static sites but can also host Node.js functions.

### Steps:

1. **Create `netlify.toml`**:
   ```toml
   [build]
     command = "npm install"
     functions = "netlify/functions"
   
   [[redirects]]
     from = "/*"
     to = "/.netlify/functions/server"
     status = 200
   ```

2. **Create Netlify Function** (convert Express app):
   - You'll need to adapt your Express app for serverless
   - Or use Netlify's Node.js runtime

3. **Deploy**:
   - Go to [netlify.com](https://netlify.com)
   - Sign up/login with GitHub
   - Click "New site from Git"
   - Select repository
   - Configure build settings
   - Deploy

**Pros**: Free tier, great CDN, easy static hosting
**Cons**: Requires adaptation for serverless functions

---

## Heroku (Paid)

Heroku is a traditional PaaS option (no longer has free tier).

### Steps:

1. **Create `Procfile`**:
   ```
   web: node server.js
   ```

2. **Install Heroku CLI**:
   ```bash
   brew install heroku/brew/heroku  # macOS
   # or visit https://devcenter.heroku.com/articles/heroku-cli
   ```

3. **Deploy**:
   ```bash
   heroku login
   heroku create comment-extractor
   git push heroku main
   ```

4. **Set Environment Variables**:
   ```bash
   heroku config:set NODE_ENV=production
   ```

**Pros**: Reliable, well-documented, add-ons available
**Cons**: Paid service (starts at $5/month)

---

## DigitalOcean App Platform

DigitalOcean offers a simple PaaS with a free trial.

### Steps:

1. **Create `app.yaml`**:
   ```yaml
   name: comment-extractor
   services:
     - name: web
       github:
         repo: ghareebghareeb/comment-extractor
         branch: main
       run_command: npm start
       environment_slug: node-js
       instance_count: 1
       instance_size_slug: basic-xxs
   ```

2. **Deploy**:
   - Go to [cloud.digitalocean.com](https://cloud.digitalocean.com)
   - Sign up/login
   - Go to App Platform
   - Click "Create App"
   - Connect GitHub repository
   - Configure and deploy

**Pros**: Simple, scalable, good documentation
**Cons**: Paid (but has free trial)

---

## Self-Hosting with VPS

Deploy on your own server (DigitalOcean Droplet, AWS EC2, etc.).

### Steps:

1. **SSH into your server**:
   ```bash
   ssh user@your-server-ip
   ```

2. **Install Node.js**:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

3. **Clone repository**:
   ```bash
   git clone https://github.com/ghareebghareeb/comment-extractor.git
   cd comment-extractor
   npm install
   ```

4. **Install PM2** (process manager):
   ```bash
   npm install -g pm2
   pm2 start server.js --name comment-extractor
   pm2 save
   pm2 startup
   ```

5. **Set up Nginx** (reverse proxy):
   ```bash
   sudo apt install nginx
   ```

6. **Configure Nginx**:
   Create `/etc/nginx/sites-available/comment-extractor`:
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

7. **Enable site**:
   ```bash
   sudo ln -s /etc/nginx/sites-available/comment-extractor /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

8. **Set up SSL with Let's Encrypt**:
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

**Pros**: Full control, can be cost-effective
**Cons**: Requires server management knowledge

---

## Quick Start: Vercel (Easiest)

For the quickest deployment, use Vercel:

1. **Create `vercel.json`** in your project root
2. **Push to GitHub** (already done)
3. **Go to vercel.com** and import your repo
4. **Deploy!**

Your app will be live at: `https://comment-extractor.vercel.app`

---

## Environment Variables

For all platforms, you may need to set:
- `PORT` (usually auto-set by platform)
- `NODE_ENV=production`
- Any API keys (if you add them later)

---

## Post-Deployment

1. **Update CORS settings** if needed
2. **Test all endpoints**
3. **Set up custom domain** (optional)
4. **Enable monitoring** (optional)

---

## Recommended for Beginners

**Best Choice: Vercel or Render**
- Both are free
- Easy setup
- Automatic deployments from GitHub
- No credit card required

Choose **Vercel** if you want the easiest setup.
Choose **Render** if you need persistent storage or longer-running processes.

