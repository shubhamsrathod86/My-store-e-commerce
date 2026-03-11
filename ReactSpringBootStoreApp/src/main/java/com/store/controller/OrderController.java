package com.store.controller;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import com.store.model.Order;
import com.store.model.Product;
import com.store.model.User;
import com.store.repository.OrderRepo;
import com.store.repository.ProductRepository;
import com.store.repository.UserRepo;
import com.store.security.JwtUtil;

import jakarta.servlet.http.HttpServletRequest;

@RestController
@CrossOrigin("*")
public class OrderController {

    @Autowired
    OrderRepo orderRepo;

    @Autowired
    UserRepo userRepo;

    @Autowired
    ProductRepository productRepo;

    @Autowired
    JwtUtil jwtUtil;

    // ✅ Get user from token
    private User getLoggedInUser(HttpServletRequest request) {
        try {
            String authHeader = request.getHeader("Authorization");
            if (authHeader == null || !authHeader.startsWith("Bearer ")) return null;
            String token = authHeader.substring(7);
            int userId = jwtUtil.extractUserId(token);
            return userRepo.findById(userId).orElse(null);
        } catch (Exception e) {
            return null;
        }
    }

    // ✅ Place order — called from Payment page
    @PostMapping("/placeorder")
    public ResponseEntity<?> placeOrder(
            @RequestBody Map<String, Object> orderRequest,
            HttpServletRequest request) {

        User user = getLoggedInUser(request);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Please login first");
        }

        try {
            List<Map<String, Object>> items = (List<Map<String, Object>>) orderRequest.get("cartItems");
            String paymentMethod = (String) orderRequest.get("paymentMethod");
            String invoiceNumber = (String) orderRequest.get("invoiceNumber");

            // ✅ Status based on payment method
            String status = paymentMethod.equalsIgnoreCase("COD") ? "PENDING" : "PAID";

            for (Map<String, Object> item : items) {
                Order order = new Order();
                order.setInvoiceNumber(invoiceNumber);
                order.setProductName((String) item.get("name"));
                order.setProductPrice(Double.valueOf(item.get("price").toString()));
                order.setPaymentMethod(paymentMethod.toUpperCase());
                order.setStatus(status);
                order.setOrderDate(LocalDateTime.now());
                order.setUser(user);

                // ✅ Link product if id exists
                if (item.get("id") != null) {
                    int productId = Integer.parseInt(item.get("id").toString());
                    productRepo.findById(productId).ifPresent(order::setProduct);
                }

                orderRepo.save(order);
            }

            return ResponseEntity.ok("Order placed successfully");

        } catch (Exception e) {
            System.out.println("Order error: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Order failed");
        }
    }

    // ✅ Get my orders — customer
    @GetMapping("/myorders")
    public ResponseEntity<?> getMyOrders(HttpServletRequest request) {
        User user = getLoggedInUser(request);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Please login first");
        }
        List<Order> orders = orderRepo.findByUserId(user.getId());
        return ResponseEntity.ok(orders);
    }

    // ✅ Get all orders — admin
    @GetMapping("/allorders")
    public ResponseEntity<?> getAllOrders(HttpServletRequest request) {
        User user = getLoggedInUser(request);
        if (user == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Please login first");
        if (!user.getUserType().equalsIgnoreCase("admin")) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Admin access only");
        }
        return ResponseEntity.ok(orderRepo.findAllByOrderByOrderDateDesc());
    }

    // ✅ Update order status — admin only
    @PutMapping("/updateorderstatus/{id}")
    public ResponseEntity<?> updateStatus(
            @PathVariable int id,
            @RequestBody Map<String, String> body,
            HttpServletRequest request) {

        User user = getLoggedInUser(request);
        if (user == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Please login first");
        if (!user.getUserType().equalsIgnoreCase("admin")) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Admin access only");
        }

        Order order = orderRepo.findById(id).orElse(null);
        if (order == null) return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Order not found");

        order.setStatus(body.get("status"));
        orderRepo.save(order);
        return ResponseEntity.ok("Status updated");
    }
}