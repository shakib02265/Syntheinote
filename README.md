# AI Paper Summarizer (Local Model + Web Frontend)

This is a full project for an **AI Paper Summarizer**:

- 🧠 Uses a **free, local pretrained model** (`facebook/bart-large-cnn`) for summarization.
- 📄 Accepts **PDF uploads** or **pasted text**.
- 📌 Returns an **easy bullet-point summary**.
- 📥 Lets the user **download the summary as a PDF**.
- 🌐 Frontend: pure **HTML + CSS + JavaScript** (can be hosted on Vercel as static site).
- 🐍 Backend: **Python + FastAPI**, runs locally or on your own server.

> 💡 Recommended setup:  
> - Host **frontend** on Vercel (static).  
> - Run **backend** on your machine or a separate server (because running heavy ML models on Vercel serverless functions is not practical).

---

## 📁 Project Structure

```text
ai-paper-summarizer/
  backend/
    main.py
    requirements.txt
  frontend/
    index.html
    style.css
    script.js
```

---

## 🛠 1. Backend Setup (Local, Python + FastAPI)

### 1.1. Create virtual environment (optional but recommended)

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

### 1.2. Install dependencies

```bash
pip install -r requirements.txt
```

The first time you run the app, the `facebook/bart-large-cnn` model will be downloaded automatically.

### 1.3. Run the FastAPI server

```bash
uvicorn main:app --reload
```

The API will start at:

```text
http://127.0.0.1:8000
```

You can check it in your browser:

```text
http://127.0.0.1:8000/health
```

You should see: `{"status": "ok", "model": "facebook/bart-large-cnn"}`

---

## 🖥 2. Frontend Setup (Static HTML/CSS/JS)

### 2.1. Local testing

Open `frontend/index.html` directly in your browser:

```text
ai-paper-summarizer/frontend/index.html
```

> **Important:** Make sure the `BACKEND_URL` in `frontend/script.js` matches your backend address:
>
> ```js
> const BACKEND_URL = "http://127.0.0.1:8000";
> ```

Now you can:

- Upload a PDF and click **"Summarize PDF"**
- Paste text and click **"Summarize Text"**
- View the bullet-point summary
- Click **"Download Summary as PDF"**

---

## ▲ 3. Hosting Frontend on Vercel

You can host only the **frontend** on Vercel (recommended).

### 3.1. Prepare repo

1. Put everything into a GitHub repo, e.g. `ai-paper-summarizer`.
2. In the repo root, you can keep `frontend/` and `backend/` as they are.

### 3.2. Deploy frontend on Vercel

Two simple options:

#### Option A: Only deploy `frontend` folder

- Create a new Vercel project.
- Set **"Root Directory"** to `frontend`.
- Vercel will serve `index.html` as a static site.

#### Option B: Move frontend files to root

Move these files from `frontend/` to the repository root:

- `index.html`
- `style.css`
- `script.js`

Then Vercel will automatically treat it as a static site.

### 3.3. Point frontend to your backend URL

In `script.js` change:

```js
const BACKEND_URL = "http://127.0.0.1:8000";
```

to your backend URL, for example:

```js
const BACKEND_URL = "https://your-backend-domain.com";
```

> ⚠ **Note:** Vercel is not ideal for running heavy local ML models (like `facebook/bart-large-cnn`) inside serverless functions. That’s why this project is designed with:
> - Backend = Python app (runs on your machine or any server with enough RAM/CPU/GPU)
> - Frontend = lightweight static site on Vercel

You can deploy the backend to other platforms like:
- Render
- Railway
- A small VPS
- Your own PC (for personal use)

---

## 🔌 API Summary

### `POST /summarize-text`

**Body (JSON):**

```json
{
  "text": "long text here"
}
```

**Response:**

```json
{
  "summary": "plain paragraph summary...",
  "bullets": "• bullet 1\n• bullet 2\n..."
}
```

### `POST /summarize-pdf`

**Body:** `multipart/form-data` with `file` (PDF).

**Response:**

```json
{
  "summary": "plain paragraph summary...",
  "bullets": "• bullet 1\n• bullet 2\n..."
}
```

### `POST /download-summary-pdf`

**Body:** `multipart/form-data` with:

- `summary`: the bullet summary text

**Response:**

- `application/pdf` file (downloaded as `summary.pdf`).

---

## ✅ What you can customize

- Change the model: edit `MODEL_NAME` in `backend/main.py`:
  - `"google/pegasus-xsum"`
  - `"t5-base"`
  - etc.
- Change bullet formatting in `to_bullet_points` function.
- Improve PDF layout in `generate_pdf_from_text`.
- Style the UI more in `frontend/style.css`.

---

## 🚀 Next Ideas

- Add language selection (e.g., summarize in Bangla).
- Extract and summarize sections: Abstract, Methods, Results, Conclusion.
- Add login + history (store past summaries in a database).
- Allow exporting also as `.txt` or `.docx`.

Enjoy building! 🎓🧠📄
