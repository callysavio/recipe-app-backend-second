import nodemailer from "nodemailer";

export const createTransporter = () => {
  // Use env vars
  // For Gmail app password:
  // process.env.GMAIL_USER = 'you@gmail.com'
  // process.env.GMAIL_PASS = 'app_password'
  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_PASS,
    },
    logger: true,
    debug: true,
  });

};

export const sendOtpEmail = async (toEmail, otp) => {
  const transporter = createTransporter();
  const mailOptions = {
    from: process.env.GMAIL_USER,
    to: toEmail,
    subject: "Your Recipe App OTP",
    text: `Your login OTP is ${otp}. It expires in 10 minutes.`,
    html: `<p style='background-color: midnightblue; color: white; padding: 10px'>Your login OTP is <b>${otp}</b>. It expires in 10 minutes.</p>`,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent:", info.response);
    return info;
  } catch (error) {
    console.error("Error sending email:", error);
    throw error;
  }
};

