package com.store.serviceimpl;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.store.model.Product;
import com.store.repository.ProductRepository;
import com.store.service.ProductServiceI;

@Service
public class ProductServiceImpl implements ProductServiceI {

    @Autowired
    ProductRepository pr;

    @Override
    public Product addproduct(Product p) {
        return pr.save(p);
    }

    @Override
    public List<Product> getAllData() {
        return pr.findAll();
    }

    @Override
    public Product getsingleProduct(int id) {
        Optional<Product> p = pr.findById(id);
        return p.isPresent() ? p.get() : null;
    }

    @Override
    public void deleteProduct(int id) {
        pr.deleteById(id);
    }

    @Override
    public Product updateProduct(int id, Product p) {
        Optional<Product> existingProduct = pr.findById(id);

        if (existingProduct.isPresent()) {
            Product existing = existingProduct.get();
            existing.setName(p.getName());
            existing.setCategory(p.getCategory());
            existing.setDescription(p.getDescription());
            existing.setPrice(p.getPrice());
            existing.setQuantity(p.getQuantity());
            existing.setInStock(p.getInStock());
            existing.setSupplier(p.getSupplier());
            return pr.save(existing);
        }

        return null;
    }
}