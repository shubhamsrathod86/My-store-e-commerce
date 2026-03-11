package com.store.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import com.store.model.Category;

public interface CategoryRepo extends JpaRepository<Category, Integer> {

    Optional<Category> findByName(String name); // ✅ Needed for category lookup
}