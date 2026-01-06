from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from models import Base
from database import engine
import uvicorn
from API import distributor,Auth,Labs,Stock,OTP,QRid, sync_routes, installation
from sqlalchemy import text
import analytics
Base.metadata.create_all(bind=engine)

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://ivd-project.netlify.app","http://localhost:5173","https://robonik-project.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(distributor.router)
app.include_router(Auth.router)
app.include_router(Labs.router)
app.include_router(Stock.router)
app.include_router(OTP.router)
app.include_router(QRid.router)
app.include_router(analytics.router)
app.include_router(sync_routes.router)
app.include_router(installation.router)
if __name__=="__main__":
    uvicorn.run("main:app",host="127.0.0.1",port=8000,reload=True)