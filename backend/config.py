from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    SUPERADMIN_EMAIL:str
    SUPERADMIN_PASSWORD:str

    class Config:
        env_file="prod.env"

settings=Settings()