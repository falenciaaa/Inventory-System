package com.inventory.service;

import com.inventory.entity.Category;
import com.inventory.exception.CustomException;
import com.inventory.repository.CategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class CategoryService {
    
    @Autowired
    private CategoryRepository categoryRepository;
    
    public List<Category> getAll() {
        return categoryRepository.findAll();
    }
    
    public Category getById(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new CustomException("Category not found"));
    }
    
    public Category create(Category category) {
        return categoryRepository.save(category);
    }
    
    public Category update(Long id, Category category) {
        Category existing = getById(id);
        existing.setName(category.getName());
        existing.setDescription(category.getDescription());
        return categoryRepository.save(existing);
    }
    
    public void delete(Long id) {
        categoryRepository.deleteById(id);
    }
    
    public List<Category> search(String name) {
        return categoryRepository.findByNameContainingIgnoreCase(name);
    }
}
