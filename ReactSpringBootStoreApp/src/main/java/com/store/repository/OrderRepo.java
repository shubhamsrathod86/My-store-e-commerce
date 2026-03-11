package com.store.repository;

import com.store.model.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OrderRepo extends JpaRepository<Order, Integer> {
    // ✅ Get orders by user id
    List<Order> findByUserId(int userId);

    // ✅ Get all orders (admin)
    List<Order> findAllByOrderByOrderDateDesc();
}