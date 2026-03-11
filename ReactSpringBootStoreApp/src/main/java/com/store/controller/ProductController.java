package com.store.controller;

import java.io.IOException;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.store.model.*;
import com.store.repository.CategoryRepo;
import com.store.repository.ProductRepository;
import com.store.repository.UserRepo;
import com.store.security.JwtUtil;
import com.store.service.ProductServiceI;

import jakarta.servlet.http.HttpServletRequest; // ✅ Important import

@RestController
@CrossOrigin("*")
public class ProductController {

    @Autowired
    ProductServiceI ps;

    @Autowired
    UserRepo userRepo;

    @Autowired
    CategoryRepo categoryRepo;

    @Autowired
    private ProductRepository productRepo;

    @Autowired
    JwtUtil jwtUtil;

    // ✅ Get logged in user from JWT
    private User getLoggedInUser(HttpServletRequest request) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String token = null;

            if (auth != null && auth.getDetails() instanceof String) {
                token = (String) auth.getDetails();
                System.out.println("Token from SecurityContext");
            } else {
                String authHeader = request.getHeader("Authorization");
                System.out.println("Auth Header: " + authHeader);
                if (authHeader != null && authHeader.startsWith("Bearer ")) {
                    token = authHeader.substring(7);
                    System.out.println("Token from Header");
                }
            }

            if (token == null) {
                System.out.println("Token is null!");
                return null;
            }

            int userId = jwtUtil.extractUserId(token);
            System.out.println("UserId from token: " + userId);

            User user = userRepo.findById(userId).orElse(null);
            System.out.println("User found: " + (user != null ? user.getUsername() : "null"));
            return user;

        } catch (Exception e) {
            System.out.println("getLoggedInUser error: " + e.getMessage());
            e.printStackTrace();
            return null;
        }
    }

    // ✅ Check role
    private boolean hasRole(User user, String... roles) {
        for (String role : roles) {
            if (user.getUserType().equalsIgnoreCase(role)) {
                return true;
            }
        }
        return false;
    }

    // ================= ADD PRODUCT (form-data) =================
    @PostMapping("/product")
    public ResponseEntity<?> addProduct(
            @RequestParam String name,
            @RequestParam Double price,
            @RequestParam String category,
            @RequestParam String description,
            @RequestParam String supplier,
            @RequestParam Integer quantity,
            @RequestParam Boolean inStock,
            @RequestParam(required = false) MultipartFile image,
            HttpServletRequest request) { // ✅ HttpServletRequest added

        System.out.println("=== ADD PRODUCT CALLED ===");
        System.out.println("Name: " + name);
        System.out.println("Category: " + category);
        System.out.println("Image: " + (image != null ? image.getOriginalFilename() : "null"));

        User seller = getLoggedInUser(request);

        if (seller == null) {
            System.out.println("Seller is null — unauthorized");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please login first");
        }

        System.out.println("Seller found: " + seller.getUsername());

        if (!hasRole(seller, "seller", "admin")) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Only sellers and admins can add products");
        }

        Product product = new Product();
        product.setName(name);
        product.setPrice(price);
        product.setDescription(description);
        product.setSupplier(supplier);
        product.setQuantity(quantity);
        product.setInStock(inStock);
        product.setSeller(seller);

        Category c = categoryRepo.findByName(category)
                .orElseGet(() -> categoryRepo.save(new Category(category)));
        product.setCategory(c);

        if (image != null && !image.isEmpty()) {
            try {
                product.setImage(image.getBytes());
                System.out.println("Image saved: " + image.getOriginalFilename());
            } catch (IOException e) {
                System.out.println("Image error: " + e.getMessage());
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body("Image upload failed");
            }
        } else {
            System.out.println("No image provided");
        }

        ps.addproduct(product);
        System.out.println("Product saved successfully!");
        return ResponseEntity.ok("Product added successfully");
    }

    // ================= ADD PRODUCT JSON =================
    @PostMapping("/product/json")
    public ResponseEntity<?> addProductJson(
            @RequestBody ProductRequest productRequest,
            HttpServletRequest request) { // ✅ HttpServletRequest added

        System.out.println("=== ADD PRODUCT JSON CALLED ===");

        User seller = getLoggedInUser(request);

        if (seller == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please login first");
        }

        if (!hasRole(seller, "seller", "admin")) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Only sellers and admins can add products");
        }

        Product product = new Product();
        product.setName(productRequest.getName());
        product.setPrice(productRequest.getPrice());
        product.setDescription(productRequest.getDescription());
        product.setSupplier(productRequest.getSupplier());
        product.setQuantity(productRequest.getQuantity());
        product.setInStock(productRequest.isInStock());
        product.setSeller(seller);

        Category c = categoryRepo.findByName(productRequest.getCategory())
                .orElseGet(() -> categoryRepo.save(new Category(productRequest.getCategory())));
        product.setCategory(c);

        ps.addproduct(product);
        return ResponseEntity.ok("Product added successfully");
    }

    // ================= UPDATE PRODUCT (form-data) =================
    @PutMapping("/updateProduct/{id}")
    public ResponseEntity<?> updateProduct(
            @PathVariable int id,
            @RequestParam String name,
            @RequestParam Double price,
            @RequestParam String category,
            @RequestParam String description,
            @RequestParam String supplier,
            @RequestParam Integer quantity,
            @RequestParam Boolean inStock,
            @RequestParam(required = false) MultipartFile image,
            HttpServletRequest request) { // ✅ HttpServletRequest added

        System.out.println("=== UPDATE PRODUCT CALLED ===");

        User loggedUser = getLoggedInUser(request);

        if (loggedUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please login first");
        }

        if (!hasRole(loggedUser, "seller", "admin")) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Only sellers and admins can update products");
        }

        Product product = ps.getsingleProduct(id);
        if (product == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Product not found");
        }

        if (loggedUser.getUserType().equalsIgnoreCase("seller")) {
            if (product.getSeller() == null ||
                    product.getSeller().getId() != loggedUser.getId()) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("You cannot update this product");
            }
        }

        product.setName(name);
        product.setPrice(price);
        product.setDescription(description);
        product.setSupplier(supplier);
        product.setQuantity(quantity);
        product.setInStock(inStock);

        Category c = categoryRepo.findByName(category)
                .orElseGet(() -> categoryRepo.save(new Category(category)));
        product.setCategory(c);

        if (image != null && !image.isEmpty()) {
            try {
                product.setImage(image.getBytes());
            } catch (Exception e) {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body("Image update failed");
            }
        }

        ps.addproduct(product);
        return ResponseEntity.ok("Product updated successfully");
    }

    // ================= UPDATE PRODUCT JSON =================
    @PutMapping("/updateProduct/json/{id}")
    public ResponseEntity<?> updateProductJson(
            @PathVariable int id,
            @RequestBody ProductRequest productRequest,
            HttpServletRequest request) { // ✅ HttpServletRequest added

        System.out.println("=== UPDATE PRODUCT JSON CALLED ===");

        User loggedUser = getLoggedInUser(request);

        if (loggedUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please login first");
        }

        if (!hasRole(loggedUser, "seller", "admin")) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Only sellers and admins can update products");
        }

        Product product = ps.getsingleProduct(id);
        if (product == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Product not found");
        }

        if (loggedUser.getUserType().equalsIgnoreCase("seller")) {
            if (product.getSeller() == null ||
                    product.getSeller().getId() != loggedUser.getId()) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("You cannot update this product");
            }
        }

        product.setName(productRequest.getName());
        product.setPrice(productRequest.getPrice());
        product.setDescription(productRequest.getDescription());
        product.setSupplier(productRequest.getSupplier());
        product.setQuantity(productRequest.getQuantity());
        product.setInStock(productRequest.isInStock());

        Category c = categoryRepo.findByName(productRequest.getCategory())
                .orElseGet(() -> categoryRepo.save(new Category(productRequest.getCategory())));
        product.setCategory(c);

        ps.addproduct(product);
        return ResponseEntity.ok("Product updated successfully");
    }

    // ================= DELETE PRODUCT =================
    @DeleteMapping("/deleteProduct/{id}")
    public ResponseEntity<?> deleteProduct(
            @PathVariable int id,
            HttpServletRequest request) { // ✅ HttpServletRequest added

        System.out.println("=== DELETE PRODUCT CALLED ===");

        User loggedUser = getLoggedInUser(request);

        if (loggedUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please login first");
        }

        if (!hasRole(loggedUser, "seller", "admin")) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Only sellers and admins can delete products");
        }

        Product product = ps.getsingleProduct(id);
        if (product == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Product not found");
        }

        if (loggedUser.getUserType().equalsIgnoreCase("seller")) {
            if (product.getSeller() == null ||
                    product.getSeller().getId() != loggedUser.getId()) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("You cannot delete this product");
            }
        }

        ps.deleteProduct(id);
        return ResponseEntity.ok("Deleted successfully");
    }

    // ================= BUY PRODUCT =================
    @PostMapping("/api/products/{id}/buy")
    public ResponseEntity<?> buyProduct(
            @PathVariable int id,
            HttpServletRequest request) { // ✅ HttpServletRequest added

        System.out.println("=== BUY PRODUCT CALLED ===");

        User buyer = getLoggedInUser(request);

        if (buyer == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please login first");
        }

        Product product = ps.getsingleProduct(id);
        if (product == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Product not found");
        }

        if (!product.getInStock() || product.getQuantity() <= 0) {
            return ResponseEntity.badRequest().body("Out of stock");
        }

        product.setQuantity(product.getQuantity() - 1);
        if (product.getQuantity() == 0) {
            product.setInStock(false);
        }

        ps.addproduct(product);
        return ResponseEntity.ok("Purchase successful");
    }

    // ================= GET ALL PRODUCTS =================
    @GetMapping("/getproducts")
    public List<Product> getproducts() {
        return ps.getAllData();
    }

    // ================= LOW STOCK PRODUCTS =================
@GetMapping("/lowstock")
public ResponseEntity<?> getLowStockProducts(HttpServletRequest request) {
    String authHeader = request.getHeader("Authorization");
    if (authHeader == null || !authHeader.startsWith("Bearer ")) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Please login first");
    }

    // ✅ Use injected productRepo instance (not static)
    List<Product> allProducts = productRepo.findAll();

    // ✅ quantity is int (primitive) — no null check needed
    List<Product> lowStock = allProducts.stream()
        .filter(p -> p.getQuantity() <= 5)
        .collect(java.util.stream.Collectors.toList());

    // ✅ Remove image data to keep response small
    lowStock.forEach(p -> p.setImage(null));

    return ResponseEntity.ok(lowStock);
}
}