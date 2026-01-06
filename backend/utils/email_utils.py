import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os

# CONFIGURATION
# (Keep your existing credentials here)
SMTP_SERVER = "smtp.gmail.com"
SMTP_PORT = 587
SENDER_EMAIL = "ris.mis.rt22@dypatil.edu"  # Your senior's email
SENDER_PASSWORD = "vxku tedq bcfe dazm"   # Your App Password

def send_installation_email(to_email: str, distributor_name: str, lab_name: str, machine_id: str, otp: str):
    try:
        subject = f"Installation OTP for {lab_name}"
        
        # ✅ UPDATED HTML: REMOVED MACHINE ID
        body = f"""
        <html>
          <body style="font-family: Arial, sans-serif; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
                
                <h2 style="color: #1BC6B4; text-align: center;">I.V.D Installation Request</h2>
                
                <p>Hello <b>{distributor_name}</b>,</p>
                <p>You have requested to install a machine at <b>{lab_name}</b>.</p>
                
                <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; text-align: center; margin: 20px 0;">
                    <p style="margin: 0; font-size: 14px; color: #666;">Your Verification OTP</p>
                    <p style="margin: 5px 0 0 0; font-size: 32px; font-weight: bold; color: #333; letter-spacing: 5px;">{otp}</p>
                </div>

                <p>Please enter this OTP on the machine screen to verify the installation and link this device to the lab.</p>
                
                <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
                <p style="font-size: 12px; color: #999; text-align: center;">This OTP is valid for 30 minutes.<br>I.V.D Systems Automated Message</p>
            </div>
          </body>
        </html>
        """

        msg = MIMEMultipart()
        msg['From'] = SENDER_EMAIL
        msg['To'] = to_email
        msg['Subject'] = subject
        msg.attach(MIMEText(body, 'html'))

        server = smtplib.SMTP(SMTP_SERVER, SMTP_PORT)
        server.starttls()
        server.login(SENDER_EMAIL, SENDER_PASSWORD)
        text = msg.as_string()
        server.sendmail(SENDER_EMAIL, to_email, text)
        server.quit()
        
        print(f"✅ Email sent successfully to {to_email}")
        return True

    except Exception as e:
        print(f"❌ Failed to send email: {str(e)}")
        return False