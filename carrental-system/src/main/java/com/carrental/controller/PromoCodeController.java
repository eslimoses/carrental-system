package com.carrental.controller;

import com.carrental.entity.PromoCode;
import com.carrental.repository.PromoCodeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/promo-codes")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PromoCodeController {
    private final PromoCodeRepository promoCodeRepository;
    private final com.carrental.repository.BookingRepository bookingRepository;

    @GetMapping
    public ResponseEntity<List<PromoCode>> getAllPromoCodes() {
        return ResponseEntity.ok(promoCodeRepository.findAll());
    }

    @PostMapping
    public ResponseEntity<PromoCode> createPromoCode(@RequestBody PromoCode promoCode) {
        if (promoCode.getCode() == null || promoCode.getCode().trim().isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        
        String code = promoCode.getCode().toUpperCase();
        PromoCode toSave = promoCodeRepository.findByCode(code)
                .map(existing -> {
                    if (promoCode.getDescription() != null) existing.setDescription(promoCode.getDescription());
                    if (promoCode.getCategory() != null) existing.setCategory(promoCode.getCategory());
                    if (promoCode.getImageUrl() != null) existing.setImageUrl(promoCode.getImageUrl());
                    if (promoCode.getDiscountPercentage() != null) existing.setDiscountPercentage(promoCode.getDiscountPercentage());
                    if (promoCode.getMaxDiscountAmount() != null) existing.setMaxDiscountAmount(promoCode.getMaxDiscountAmount());
                    if (promoCode.getUsageLimit() != null) existing.setUsageLimit(promoCode.getUsageLimit());
                    if (promoCode.getIsActive() != null) existing.setIsActive(promoCode.getIsActive());
                    if (promoCode.getValidFrom() != null) existing.setValidFrom(promoCode.getValidFrom());
                    if (promoCode.getValidUntil() != null) existing.setValidUntil(promoCode.getValidUntil());
                    return existing;
                })
                .orElseGet(() -> {
                    if (promoCode.getUsedCount() == null) promoCode.setUsedCount(0);
                    if (promoCode.getIsActive() == null) promoCode.setIsActive(true);
                    promoCode.setCode(code);
                    if (promoCode.getValidFrom() == null) promoCode.setValidFrom(LocalDateTime.now());
                    if (promoCode.getValidUntil() == null) promoCode.setValidUntil(LocalDateTime.now().plusYears(1));
                    if (promoCode.getDescription() == null) promoCode.setDescription("Standard Discount");
                    return promoCode;
                });
        
        return ResponseEntity.ok(promoCodeRepository.save(toSave));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePromoCode(@PathVariable Long id) {
        promoCodeRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/validate")
    public ResponseEntity<?> validatePromoCode(@RequestBody Map<String, Object> request) {
        String code = (String) request.get("code");
        Long userId = request.get("userId") != null ? Long.valueOf(request.get("userId").toString()) : null;
        
        if (code == null || code.trim().isEmpty()) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Please enter a promo code");
            return ResponseEntity.badRequest().body(error);
        }

        return promoCodeRepository.findByCode(code.toUpperCase())
                .map(promo -> {
                    Map<String, Object> response = new HashMap<>();

                    // Check if user already used this code if userId is provided
                    if (userId != null && bookingRepository.existsByCustomer_IdAndCouponCode(userId, code.toUpperCase())) {
                        response.put("valid", false);
                        response.put("message", "You have already used this promo code");
                        return ResponseEntity.ok(response);
                    }

                    if (!promo.getIsActive()) {
                        response.put("valid", false);
                        response.put("message", "This promo code is no longer active");
                        return ResponseEntity.ok(response);
                    }

                    LocalDateTime now = LocalDateTime.now();
                    if (promo.getValidFrom() != null && now.isBefore(promo.getValidFrom())) {
                        response.put("valid", false);
                        response.put("message", "This promo code is not yet valid");
                        return ResponseEntity.ok(response);
                    }

                    if (promo.getValidUntil() != null && now.isAfter(promo.getValidUntil())) {
                        response.put("valid", false);
                        response.put("message", "This promo code has expired");
                        return ResponseEntity.ok(response);
                    }

                    if (promo.getUsageLimit() != null && promo.getUsedCount() >= promo.getUsageLimit()) {
                        response.put("valid", false);
                        response.put("message", "This promo code has reached its usage limit");
                        return ResponseEntity.ok(response);
                    }

                    response.put("valid", true);
                    response.put("discountPercentage", promo.getDiscountPercentage());
                    response.put("maxDiscountAmount", promo.getMaxDiscountAmount());
                    response.put("message", "Promo code applied! " + promo.getDiscountPercentage() + "% discount");
                    return ResponseEntity.ok(response);
                })
                .orElseGet(() -> {
                    // Fallback: support hardcoded coupons for demo
                    Map<String, Object> response = new HashMap<>();
                    Map<String, BigDecimal> hardcodedCoupons = Map.of(
                            "SAVE10", new BigDecimal("10"),
                            "SAVE15", new BigDecimal("15"),
                            "SAVE20", new BigDecimal("20"),
                            "WELCOME", new BigDecimal("5"),
                            "LOYALTY", new BigDecimal("25"),
                            "FIRST30", new BigDecimal("30"),
                            "WEEKEND", new BigDecimal("10"),
                            "WEEKEND15", new BigDecimal("15")
                    );

                    BigDecimal discount = hardcodedCoupons.get(code.toUpperCase());
                    if (discount != null) {
                        // Also check reuse for hardcoded coupons
                        if (userId != null && bookingRepository.existsByCustomer_IdAndCouponCode(userId, code.toUpperCase())) {
                            response.put("valid", false);
                            response.put("message", "You have already used this promo code");
                        } else {
                            response.put("valid", true);
                            response.put("discountPercentage", discount);
                            response.put("message", "Promo code applied! " + discount + "% discount");
                        }
                    } else {
                        response.put("valid", false);
                        response.put("message", "Invalid promo code");
                    }
                    return ResponseEntity.ok(response);
                });
    }
}
