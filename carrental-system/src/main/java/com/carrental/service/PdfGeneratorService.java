package com.carrental.service;

import com.carrental.entity.Bill;
import com.carrental.entity.Booking;
import com.carrental.entity.Payment;
import com.lowagie.text.*;
import com.lowagie.text.pdf.*;
import com.lowagie.text.pdf.draw.LineSeparator;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.awt.Color;
import java.math.BigDecimal;
import java.time.LocalDate;

@Service
public class PdfGeneratorService {

    public byte[] generateInvoicePdf(Booking booking, Payment payment, Bill bill) {
        return generateGeneralPdf(booking, payment, bill, "INVOICE");
    }

    public byte[] generateBookingSummaryPdf(Booking booking) {
        return generateGeneralPdf(booking, null, null, "BOOKING SUMMARY");
    }

    private byte[] generateGeneralPdf(Booking booking, Payment payment, Bill bill, String title) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4);
        try {
            PdfWriter.getInstance(document, out);
            document.open();

            // Fonts
            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 24, new Color(26, 31, 58));
            Font subTitleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14, new Color(59, 130, 246));
            Font headFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11, Color.BLACK);
            Font normalFont = FontFactory.getFont(FontFactory.HELVETICA, 10, Color.DARK_GRAY);
            Font boldFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, Color.BLACK);

            // Header
            Paragraph pTitle = new Paragraph("MotoGlide Car Rental", titleFont);
            pTitle.setAlignment(Element.ALIGN_CENTER);
            document.add(pTitle);

            Paragraph pSub = new Paragraph(title, subTitleFont);
            pSub.setAlignment(Element.ALIGN_CENTER);
            document.add(pSub);
            document.add(new Paragraph(" "));

            // Info Table
            PdfPTable infoTable = new PdfPTable(2);
            infoTable.setWidthPercentage(100);
            
            PdfPCell leftCell = new PdfPCell();
            leftCell.setBorder(Rectangle.NO_BORDER);
            leftCell.addElement(new Paragraph("BOOKING DETAILS", headFont));
            leftCell.addElement(new Paragraph("Booking #: " + booking.getBookingNumber(), normalFont));
            if (bill != null) leftCell.addElement(new Paragraph("Invoice #: " + bill.getBillNumber(), normalFont));
            leftCell.addElement(new Paragraph("Date: " + LocalDate.now(), normalFont));
            infoTable.addCell(leftCell);

            PdfPCell rightCell = new PdfPCell();
            rightCell.setBorder(Rectangle.NO_BORDER);
            rightCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
            rightCell.addElement(new Paragraph("CUSTOMER", headFont));
            rightCell.addElement(new Paragraph(booking.getCustomer().getFirstName() + " " + booking.getCustomer().getLastName(), normalFont));
            rightCell.addElement(new Paragraph(booking.getCustomer().getEmail(), normalFont));
            rightCell.addElement(new Paragraph(booking.getCustomer().getPhoneNumber(), normalFont));
            infoTable.addCell(rightCell);
            document.add(infoTable);

            document.add(new Paragraph(" "));
            LineSeparator line = new LineSeparator(1f, 100, new Color(229, 231, 235), Element.ALIGN_CENTER, -2);
            document.add(line);
            document.add(new Paragraph(" "));

            // Vehicle Section
            document.add(new Paragraph("VEHICLE & RENTAL INFO", headFont));
            PdfPTable vehicleTable = new PdfPTable(2);
            vehicleTable.setWidthPercentage(100);
            vehicleTable.setSpacingBefore(5);
            
            addTableRow(vehicleTable, "Vehicle Model:", booking.getVehicle().getYear() + " " + booking.getVehicle().getMake() + " " + booking.getVehicle().getModel(), normalFont);
            addTableRow(vehicleTable, "Pick-up Date:", booking.getPickupDate() + " at " + booking.getPickupTime(), normalFont);
            addTableRow(vehicleTable, "Return Date:", booking.getReturnDate().toString(), normalFont);
            addTableRow(vehicleTable, "City:", booking.getCity().getName(), normalFont);
            document.add(vehicleTable);

            document.add(new Paragraph(" "));
            document.add(line);
            document.add(new Paragraph(" "));

            // Cost Table
            document.add(new Paragraph("COST BREAKDOWN", headFont));
            PdfPTable costTable = new PdfPTable(2);
            costTable.setWidthPercentage(100);
            costTable.setSpacingBefore(5);
            
            addCostRow(costTable, "Base Rental Amount:", booking.getRentalAmount(), normalFont);
            addCostRow(costTable, "Extra Add-ons:", booking.getExtraCharges(), normalFont);
            addCostRow(costTable, "Delivery Fee:", booking.getDeliveryFee(), normalFont);
            
            if (booking.getDiscountAmount() != null && booking.getDiscountAmount().compareTo(BigDecimal.ZERO) > 0) {
                addCostRow(costTable, "Discount:", booking.getDiscountAmount().negate(), normalFont);
            }
            if (booking.getCouponDiscount() != null && booking.getCouponDiscount().compareTo(BigDecimal.ZERO) > 0) {
                addCostRow(costTable, "Coupon Discount (" + booking.getCouponCode() + "):", booking.getCouponDiscount().negate(), normalFont);
            }
            
            PdfPCell totalLabel = new PdfPCell(new Paragraph("TOTAL AMOUNT:", boldFont));
            totalLabel.setBorder(Rectangle.TOP);
            totalLabel.setPaddingTop(10);
            costTable.addCell(totalLabel);

            PdfPCell totalVal = new PdfPCell(new Paragraph("Rs. " + String.format("%.2f", booking.getTotalAmount()), boldFont));
            totalVal.setBorder(Rectangle.TOP);
            totalVal.setHorizontalAlignment(Element.ALIGN_RIGHT);
            totalVal.setPaddingTop(10);
            costTable.addCell(totalVal);
            document.add(costTable);

            // Payment/Status
            document.add(new Paragraph(" "));
            if (payment != null) {
                document.add(line);
                document.add(new Paragraph(" "));
                document.add(new Paragraph("PAYMENT STATUS: " + payment.getStatus().name(), headFont));
                document.add(new Paragraph("Transaction ID: " + payment.getTransactionId(), normalFont));
                document.add(new Paragraph("Method: " + payment.getPaymentMethod(), normalFont));
            } else {
                document.add(new Paragraph("BOOKING STATUS: " + booking.getStatus().toString().toUpperCase(), boldFont));
            }

            document.add(new Paragraph(" "));
            document.add(new Paragraph(" "));
            Paragraph footer = new Paragraph("Thank you for choosing MotoGlide! Drive safe and premium.", normalFont);
            footer.setAlignment(Element.ALIGN_CENTER);
            document.add(footer);

            document.close();
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
        return out.toByteArray();
    }

    private void addTableRow(PdfPTable table, String label, String value, Font font) {
        PdfPCell c1 = new PdfPCell(new Paragraph(label, font));
        c1.setBorder(Rectangle.NO_BORDER);
        c1.setPadding(5);
        table.addCell(c1);

        PdfPCell c2 = new PdfPCell(new Paragraph(value, font));
        c2.setBorder(Rectangle.NO_BORDER);
        c2.setPadding(5);
        table.addCell(c2);
    }

    private void addCostRow(PdfPTable table, String label, BigDecimal value, Font font) {
        PdfPCell c1 = new PdfPCell(new Paragraph(label, font));
        c1.setBorder(Rectangle.NO_BORDER);
        c1.setPadding(5);
        table.addCell(c1);

        String vStr = "Rs. " + (value != null ? String.format("%.2f", value) : "0.00");
        PdfPCell c2 = new PdfPCell(new Paragraph(vStr, font));
        c2.setBorder(Rectangle.NO_BORDER);
        c2.setHorizontalAlignment(Element.ALIGN_RIGHT);
        c2.setPadding(5);
        table.addCell(c2);
    }
}
