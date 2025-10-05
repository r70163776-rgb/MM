import firebase_admin
from firebase_admin import credentials, firestore
from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup
from telegram.ext import Application, CommandHandler, ContextTypes
import time, os

SERVICE_ACCOUNT = os.path.join(os.path.dirname(__file__), 'serviceAccountKey.json')
cred = credentials.Certificate(SERVICE_ACCOUNT)
firebase_admin.initialize_app(cred)
db = firestore.client()

TOKEN = os.environ.get('TELEGRAM_BOT_TOKEN') or 'YOUR_BOT_TOKEN_HERE'
VERCEL_URL = os.environ.get('VERCEL_URL') or 'https://YOUR_VERCEL_URL'

async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    user_id = update.effective_user.id
    user_ref = db.collection('users').document(str(user_id))
    if not user_ref.get().exists:
        cfg_doc = db.collection('config').document('global').get()
        cfg = cfg_doc.to_dict() if cfg_doc.exists else {}
        rate = cfg.get('mining_rate', 0.5)
        user_ref.set({'balance': 0.0, 'total_mined': 0.0, 'rate': rate, 'is_mining': False, 'last_time': time.time()})
    keyboard = [
        [InlineKeyboardButton('⚡ Open MiniApp', url=f'{VERCEL_URL}/?user_id={user_id}')],
        [InlineKeyboardButton('🎛 Admin Panel', url=f'{VERCEL_URL}/admin')],
        [InlineKeyboardButton('🏆 Leaderboard', url=f'{VERCEL_URL}/leaderboard')]
    ]
    await update.message.reply_text('Welcome to $CATO Mining! Use the mini app to watch ads and earn.', reply_markup=InlineKeyboardMarkup(keyboard))

async def balance(update: Update, context: ContextTypes.DEFAULT_TYPE):
    user_id = update.effective_user.id
    doc = db.collection('users').document(str(user_id)).get()
    if doc.exists:
        data = doc.to_dict()
        msg = f"💰 Balance: {data.get('balance',0):.4f}\n📊 Total Mined: {data.get('total_mined',0):.4f}"
    else:
        msg = 'No data yet.'
    await update.message.reply_text(msg)

def main():
    app = Application.builder().token(TOKEN).build()
    app.add_handler(CommandHandler('start', start))
    app.add_handler(CommandHandler('balance', balance))
    app.run_polling()

if __name__ == '__main__':
    main()
