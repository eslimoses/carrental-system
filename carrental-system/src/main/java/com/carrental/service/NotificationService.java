package com.carrental.service;

import com.carrental.entity.Bill;
import com.carrental.entity.Booking;
import com.carrental.entity.User;
import com.carrental.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import jakarta.mail.internet.MimeMessage;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.core.io.ByteArrayResource;
import java.util.List;
import java.util.ArrayList;
import java.io.File;
import java.net.URI;
import com.twilio.type.PhoneNumber;

@Service
@RequiredArgsConstructor
public class NotificationService {
    private final JavaMailSender mailSender;
    private final UserRepository userRepository;
    private final PdfGeneratorService pdfGeneratorService;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Value("${twilio.account.sid}")
    private String twilioSid;

    @Value("${twilio.auth.token}")
    private String twilioAuthToken;

    @Value("${twilio.whatsapp.from}")
    private String twilioWhatsAppFrom;

    @Value("${app.base-url:http://localhost:8080/}")
    private String appBaseUrl;

    @Value("${file.upload-dir:uploads/}")
    private String uploadDir;


    public void sendBookingConfirmation(Booking booking) {
        User customer = booking.getCustomer();
        String bookingNum = booking.getBookingNumber();
        String subject = "🚗 Booking Confirmed - " + bookingNum + " | MotoGlide";
        
        String htmlBody = String.format(
            "<html>" +
            "<body style='font-family: Arial, sans-serif; color: #333;'>" +
            "  <div style='max-width: 600px; margin: 0 auto; border: 1px solid #eee; border-radius: 8px; overflow: hidden;'>" +
            "    <div style='background-color: #1a1f3a; color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;'>" +
            "      <h1 style='margin:0;'>Booking Confirmed!</h1>" +
            "      <p style='margin:5px 0 0;'>Thank you for choosing MotoGlide</p>" +
            "    </div>" +
            "    <div style='padding: 35px; border: 1px solid #eee; border-top: 0; border-radius: 0 0 8px 8px;'>" +
            "      <p>Dear <strong>%s</strong>,</p>" +
            "      <p>Your booking <strong>%s</strong> has been successfully placed. We are excited to have you on board!</p>" +
            "      <div style='background-color: #f9f9f9; padding: 25px; border-radius: 12px; margin: 25px 0; border-left: 5px solid #1a1f3a;'>" +
            "        <p style='margin:5px 0;'><strong>Vehicle:</strong> %s %s</p>" +
            "        <p style='margin:5px 0;'><strong>Pick-up:</strong> %s at %s</p>" +
            "        <p style='margin:5px 0;'><strong>Return:</strong> %s</p>" +
            "        <p style='margin:10px 0 0; font-size: 18px; color: #1a1f3a;'><strong>Total Amount: Rs. %.2f</strong></p>" +
            "      </div>" +
            "      <p>Your <strong>Booking Summary</strong> is attached to this email. You will also receive this via WhatsApp.</p>" +
            "      <p>Safe travels!</p>" +
            "    </div>" +
            "    <div style='padding: 20px; text-align: center; font-size: 11px; color: #aaa;'>" +
            "      MotoGlide Car Rental Premium Services | Chennai, India" +
            "    </div>" +
            "  </div>" +
            "</body>" +
            "</html>",
            customer.getFirstName(),
            bookingNum,
            booking.getVehicle().getMake(), booking.getVehicle().getModel(),
            booking.getPickupDate(), booking.getPickupTime(),
            booking.getReturnDate(),
            booking.getTotalAmount()
        );

        byte[] pdfBytes = pdfGeneratorService.generateBookingSummaryPdf(booking);
        
        // Save to file for WhatsApp media URL
        String fileName = "Booking_Summary_" + bookingNum + ".pdf";
        String pdfUrl = savePdfToFile(pdfBytes, fileName);

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);
            helper.setFrom(fromEmail);
            helper.setTo(customer.getEmail());
            helper.setSubject(subject);
            helper.setText(htmlBody, true);
            
            if (pdfBytes != null) {
                helper.addAttachment(fileName, new ByteArrayResource(pdfBytes));
            }
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Error sending booking email: " + e.getMessage());
        }
        
        // Send WhatsApp with PDF
        String waBody = String.format(
            "🚗 *Booking Confirmed!* \n\nDear %s, your booking *%s* is confirmed for %s. \n\nTotal: *Rs. %.2f*. \n\nPlease find your Booking Summary attached below. \n\nThank you for choosing MotoGlide! 🏁",
            customer.getFirstName(), bookingNum, booking.getPickupDate(), booking.getTotalAmount()
        );
        sendWhatsAppMessage(customer.getPhoneNumber(), waBody, pdfUrl);
    }

    public void sendPaymentConfirmationWithInvoice(Booking booking, 
                                                      com.carrental.entity.Payment payment,
                                                      Bill bill) {
        User customer = booking.getCustomer();
        String bookingNum = booking.getBookingNumber();
        String subject = "✅ Payment Successful - Invoice " + bookingNum + " | MotoGlide";
        
        String htmlBody = String.format(
            "<html>" +
            "<body style='font-family: Arial, sans-serif; color: #333; line-height: 1.6;'>" +
            "  <div style='max-width: 600px; margin: 0 auto; border: 1px solid #eee; border-radius: 12px; overflow: hidden;'>" +
            "    <div style='background: linear-gradient(135deg, #11998e 0%%, #38ef7d 100%%); color: white; padding: 40px 20px; text-align: center; font-weight: bold;'>" +
            "      <h1 style='margin: 0; font-size: 28px;'>Payment Successful!</h1>" +
            "      <p style='margin: 10px 0 0; opacity: 0.9;'>Your ride is ready to go</p>" +
            "    </div>" +
            "    <div style='padding: 35px;'>" +
            "      <p>Dear <strong>%s</strong>,</p>" +
            "      <p>Great news! Your payment for booking <strong>%s</strong> has been processed successfully.</p>" +
            "      " +
            "      <table style='width: 100%%; border-collapse: collapse; margin: 25px 0; background-color: #f8f9fa; border-radius: 8px;'>" +
            "        <tr><td style='padding: 15px; border-bottom: 1px solid #eee;'>Vehicle</td><td style='text-align: right; padding: 15px; border-bottom: 1px solid #eee; font-weight:bold;'>%s %s</td></tr>" +
            "        <tr><td style='padding: 15px; border-bottom: 1px solid #eee;'>Total Amount Paid</td><td style='text-align: right; padding: 15px; border-bottom: 1px solid #eee; font-weight:bold; color: #11998e;'>Rs. %.2f</td></tr>" +
            "        <tr><td style='padding: 15px;'>Transaction ID</td><td style='text-align: right; padding: 15px; font-family: monospace;'>%s</td></tr>" +
            "      </table>" +
            "      " +
            "      <p>Your official <strong>Invoice</strong> is attached to this email and also sent to your WhatsApp.</p>" +
            "      <p>We look forward to seeing you at the pickup location.</p>" +
            "    </div>" +
            "  </div>" +
            "</body>" +
            "</html>",
            customer.getFirstName(), bookingNum,
            booking.getVehicle().getMake(), booking.getVehicle().getModel(),
            booking.getTotalAmount(),
            payment.getTransactionId()
        );

        byte[] pdfBytes = pdfGeneratorService.generateInvoicePdf(booking, payment, bill);
        String fileName = "Invoice_" + bookingNum + ".pdf";
        String pdfUrl = savePdfToFile(pdfBytes, fileName);

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);
            helper.setFrom(fromEmail);
            helper.setTo(customer.getEmail());
            helper.setSubject(subject);
            helper.setText(htmlBody, true);
            
            if (pdfBytes != null) {
                helper.addAttachment(fileName, new ByteArrayResource(pdfBytes));
            }
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Error sending payment email: " + e.getMessage());
        }

        // Send WhatsApp with PDF
        String waBody = String.format(
            "✅ *Payment Successful!* \n\nDear %s, your payment of *Rs. %.2f* for booking *%s* has been processed. \n\nYour digital invoice is attached below. \n\nThank you for choosing MotoGlide! 🏁",
            customer.getFirstName(), booking.getTotalAmount(), bookingNum
        );
        sendWhatsAppMessage(customer.getPhoneNumber(), waBody, pdfUrl);
    }

    private String savePdfToFile(byte[] pdfBytes, String fileName) {
        if (pdfBytes == null) return null;
        try {
            File dir = new File(uploadDir);
            if (!dir.exists()) dir.mkdirs();
            
            File file = new File(dir, fileName);
            java.nio.file.Files.write(file.toPath(), pdfBytes);
            
            // Construct the public URL
            String baseUrl = appBaseUrl.endsWith("/") ? appBaseUrl : appBaseUrl + "/";
            return baseUrl + "uploads/" + fileName;
        } catch (Exception e) {
            System.err.println("Error saving PDF to file: " + e.getMessage());
            return null;
        }
    }

    public void sendWhatsAppMessage(String to, String body) {
        sendWhatsAppMessage(to, body, null);
    }

    public void sendWhatsAppMessage(String to, String body, String mediaUrl) {
        try {
            if (to == null || to.isEmpty()) return;
            
            String target = to.startsWith("whatsapp:") ? to : "whatsapp:+91" + to; 
            
            com.twilio.Twilio.init(twilioSid, twilioAuthToken);
            
            com.twilio.rest.api.v2010.account.MessageCreator creator = 
                com.twilio.rest.api.v2010.account.Message.creator(
                    new com.twilio.type.PhoneNumber(target),
                    new com.twilio.type.PhoneNumber(twilioWhatsAppFrom),
                    body
            );
            
            if (mediaUrl != null && !mediaUrl.contains("localhost")) {
                List<java.net.URI> mediaList = new ArrayList<>();
                mediaList.add(java.net.URI.create(mediaUrl));
                creator.setMediaUrl(mediaList);
            }
            
            creator.create();
            System.out.println("WhatsApp message sent to " + target + (mediaUrl != null ? " with media" : ""));
        } catch (Throwable e) {
            System.err.println("Error sending WhatsApp message: " + e.getMessage());
            // If media sending fails (e.g. unreachable URL), retry with just text
            if (mediaUrl != null) {
                sendWhatsAppMessage(to, body, null);
            }
        }
    }

    public void sendBookingCancellation(Booking booking) {
        User customer = booking.getCustomer();
        String bookingNum = booking.getBookingNumber();
        String subject = "❌ Booking Cancelled - " + bookingNum + " | MotoGlide";
        
        String htmlBody = "<html><body>" +
            "<div style='background-color:#d9534f; color:white; padding:20px; text-align:center;'><h1>Booking Cancelled</h1></div>" +
            "<div style='padding:30px;'><p>Dear " + customer.getFirstName() + ",</p>" +
            "<p>Your booking <strong>" + bookingNum + "</strong> has been cancelled. Any refund has been initiated.</p></div>" +
            "</body></html>";

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);
            helper.setFrom(fromEmail);
            helper.setTo(customer.getEmail());
            helper.setSubject(subject);
            helper.setText(htmlBody, true);
            mailSender.send(message);
        } catch (Exception e) {
            sendEmail(customer.getEmail(), subject, "Your booking " + bookingNum + " has been cancelled.");
        }
        
        sendWhatsAppMessage(customer.getPhoneNumber(), "❌ *Booking Cancelled*: Dear " + customer.getFirstName() + ", your booking *" + bookingNum + "* has been cancelled. - MotoGlide 🏁");
    }

    private void sendEmail(String to, String subject, String body) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Error sending email: " + e.getMessage());
        }
    }

    public void sendOtpWhatsApp(String phoneNumber, String otp) {
        String body = "🔐 Your OTP for MotoGlide is: *" + otp + "*. Valid for 5 minutes.";
        sendWhatsAppMessage(phoneNumber, body);
    }

    public void sendOtpEmail(String email, String firstName, String otp) {
        String subject = "🔐 Verify your MotoGlide Account";
        String htmlBody = String.format(
            "<html><body style='font-family:sans-serif; text-align:center;'>" +
            "<h2>Verification Code</h2>" +
            "<div style='font-size:32px; font-weight:bold; letter-spacing:10px; color:#2575fc; margin:20px;'>%s</div>" +
            "<p>Hello %s, use this code to verify your account.</p>" +
            "</body></html>", otp, firstName != null ? firstName : "User"
        );
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);
            helper.setFrom(fromEmail);
            helper.setTo(email);
            helper.setSubject(subject);
            helper.setText(htmlBody, true);
            mailSender.send(message);
        } catch (Exception e) {
            sendEmail(email, subject, "Your OTP is: " + otp);
        }
    }

    public void sendBillEmail(Bill bill) {
        User customer = bill.getCustomer();
        sendEmail(customer.getEmail(), "Bill Generated - MotoGlide", "Dear " + customer.getFirstName() + ", your bill " + bill.getBillNumber() + " for Rs. " + bill.getTotalAmount() + " has been generated.");
    }
    
    public void sendBookingCompletion(Booking booking) {
        User customer = booking.getCustomer();
        sendEmail(customer.getEmail(), "Ride Completed - MotoGlide", "Dear " + customer.getFirstName() + ", hope you enjoyed your ride! Booking " + booking.getBookingNumber() + " is now complete.");
    }

    public void sendOfferWhatsApp(User customer, String offerTitle, String offerCode, String validity) {
        String body = String.format("🎁 *Special Offer!* \n\nGet ready for your next ride with %s. \nUse code: *%s* for exclusive discounts. \nValid until: %s.", offerTitle, offerCode, validity);
        sendWhatsAppMessage(customer.getPhoneNumber(), body);
    }
}
