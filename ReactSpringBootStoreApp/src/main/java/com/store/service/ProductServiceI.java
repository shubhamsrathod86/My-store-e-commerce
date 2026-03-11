package com.store.service;

import java.util.List;
import com.store.model.Product;

public interface ProductServiceI {

    Product addproduct(Product p);

    List<Product> getAllData();

    void deleteProduct(int id);

    Product getsingleProduct(int id);

    Product updateProduct(int id, Product p);
}