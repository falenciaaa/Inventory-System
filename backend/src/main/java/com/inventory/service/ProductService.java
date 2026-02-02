package com.inventory.service;

import com.inventory.entity.Product;
import com.inventory.exception.CustomException;
import com.inventory.repository.ProductRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ProductService {
    
    private static final Logger logger = LoggerFactory.getLogger(ProductService.class);
    
    @Autowired
    private ProductRepository productRepository;
    
    public List<Product> getAll() {
        logger.info("Fetching all products");
        return productRepository.findAll();
    }
    
    public Product getById(Long id) {
        logger.info("Fetching product by id: {}", id);
        return productRepository.findById(id)
                .orElseThrow(() -> new CustomException("Product not found"));
    }
    
    public Product create(Product product) {
        logger.info("Creating new product: {}", product.getName());
        Product saved = productRepository.save(product);
        logger.info("Product created with id: {}", saved.getId());
        return saved;
    }
    
    public Product update(Long id, Product product) {
        logger.info("Updating product id: {}", id);
        Product existing = getById(id);
        existing.setName(product.getName());
        existing.setDescription(product.getDescription());
        existing.setPrice(product.getPrice());
        existing.setStock(product.getStock());
        existing.setSku(product.getSku());
        existing.setCategory(product.getCategory());
        existing.setImageUrl(product.getImageUrl());
        existing.setUpdatedAt(LocalDateTime.now());
        Product updated = productRepository.save(existing);
        logger.info("Product updated: {}", id);
        return updated;
    }
    
    public void delete(Long id) {
        logger.info("Deleting product id: {}", id);
        productRepository.deleteById(id);
        logger.info("Product deleted: {}", id);
    }
    
    public List<Product> search(String name) {
        logger.info("Searching products with name: {}", name);
        return productRepository.findByNameContainingIgnoreCase(name);
    }
    
    public List<Product> getByCategory(Long categoryId) {
        logger.info("Fetching products by category id: {}", categoryId);
        return productRepository.findByCategoryId(categoryId);
    }
    
    public List<Product> getLowStock(Integer threshold) {
        logger.info("Fetching low stock products with threshold: {}", threshold);
        return productRepository.findByStockLessThan(threshold);
    }
}
