package com.ecommerce.dao;

import com.ecommerce.model.Product;
import com.ecommerce.util.SlugUtil;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class ProductDAO {

    private Product mapRow(ResultSet rs) throws SQLException {
        Product product = new Product();
        product.setId(rs.getInt("id"));
        product.setName(rs.getString("name"));
        product.setSlug(rs.getString("slug"));
        product.setDescription(rs.getString("description"));
        product.setPrice(rs.getDouble("price"));
        product.setSalePrice(rs.getDouble("sale_price"));
        product.setStock(rs.getInt("stock"));
        product.setCategoryId(rs.getInt("category_id"));
        product.setImageUrl(rs.getString("image_url"));
        product.setFeatured(rs.getBoolean("is_featured"));
        product.setActive(rs.getBoolean("is_active"));
        product.setCreatedAt(rs.getTimestamp("created_at"));
        product.setUpdatedAt(rs.getTimestamp("updated_at"));
        try {
            product.setCategoryName(rs.getString("category_name"));
        } catch (SQLException e) {
            // column not present in this query
        }
        try {
            product.setAverageRating(rs.getDouble("average_rating"));
        } catch (SQLException e) {
            // column not present
        }
        try {
            product.setReviewCount(rs.getInt("review_count"));
        } catch (SQLException e) {
            // column not present
        }
        return product;
    }

    public Product findById(int id) {
        String sql = "SELECT p.*, c.name AS category_name, " +
                     "COALESCE(AVG(r.rating), 0) AS average_rating, COUNT(r.id) AS review_count " +
                     "FROM products p " +
                     "LEFT JOIN categories c ON p.category_id = c.id " +
                     "LEFT JOIN reviews r ON r.product_id = p.id AND r.is_approved = true " +
                     "WHERE p.id = ? " +
                     "GROUP BY p.id";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return mapRow(rs);
                }
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return null;
    }

    public Product findBySlug(String slug) {
        String sql = "SELECT p.*, c.name AS category_name, " +
                     "COALESCE(AVG(r.rating), 0) AS average_rating, COUNT(r.id) AS review_count " +
                     "FROM products p " +
                     "LEFT JOIN categories c ON p.category_id = c.id " +
                     "LEFT JOIN reviews r ON r.product_id = p.id AND r.is_approved = true " +
                     "WHERE p.slug = ? " +
                     "GROUP BY p.id";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, slug);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return mapRow(rs);
                }
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return null;
    }

    public List<Product> findAll(int page, int pageSize, String sortBy, String category, String search, boolean activeOnly) {
        List<Product> products = new ArrayList<>();
        StringBuilder sql = new StringBuilder();
        List<Object> params = new ArrayList<>();

        sql.append("SELECT p.*, c.name AS category_name, ");
        sql.append("COALESCE(AVG(r.rating), 0) AS average_rating, COUNT(r.id) AS review_count ");
        sql.append("FROM products p ");
        sql.append("LEFT JOIN categories c ON p.category_id = c.id ");
        sql.append("LEFT JOIN reviews r ON r.product_id = p.id AND r.is_approved = true ");
        sql.append("WHERE 1=1 ");

        if (activeOnly) {
            sql.append("AND p.is_active = true ");
        }
        if (category != null && !category.isEmpty()) {
            sql.append("AND c.slug = ? ");
            params.add(category);
        }
        if (search != null && !search.isEmpty()) {
            sql.append("AND (p.name LIKE ? OR p.description LIKE ?) ");
            params.add("%" + search + "%");
            params.add("%" + search + "%");
        }

        sql.append("GROUP BY p.id ");

        if (sortBy == null) sortBy = "newest";
        switch (sortBy) {
            case "price_low":
                sql.append("ORDER BY COALESCE(p.sale_price, p.price) ASC ");
                break;
            case "price_high":
                sql.append("ORDER BY COALESCE(p.sale_price, p.price) DESC ");
                break;
            case "popular":
                sql.append("ORDER BY average_rating DESC ");
                break;
            case "name":
                sql.append("ORDER BY p.name ASC ");
                break;
            default:
                sql.append("ORDER BY p.created_at DESC ");
                break;
        }

        sql.append("LIMIT ?, ?");
        params.add((page - 1) * pageSize);
        params.add(pageSize);

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql.toString())) {
            for (int i = 0; i < params.size(); i++) {
                Object param = params.get(i);
                if (param instanceof String) {
                    ps.setString(i + 1, (String) param);
                } else if (param instanceof Integer) {
                    ps.setInt(i + 1, (Integer) param);
                }
            }
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    products.add(mapRow(rs));
                }
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return products;
    }

    public List<Product> findFeatured(int limit) {
        List<Product> products = new ArrayList<>();
        String sql = "SELECT p.*, c.name AS category_name, " +
                     "COALESCE(AVG(r.rating), 0) AS average_rating, COUNT(r.id) AS review_count " +
                     "FROM products p " +
                     "LEFT JOIN categories c ON p.category_id = c.id " +
                     "LEFT JOIN reviews r ON r.product_id = p.id AND r.is_approved = true " +
                     "WHERE p.is_featured = true AND p.is_active = true " +
                     "GROUP BY p.id " +
                     "ORDER BY p.created_at DESC LIMIT ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, limit);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    products.add(mapRow(rs));
                }
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return products;
    }

    public List<Product> findByCategory(int categoryId, int limit) {
        List<Product> products = new ArrayList<>();
        String sql = "SELECT p.*, c.name AS category_name, " +
                     "COALESCE(AVG(r.rating), 0) AS average_rating, COUNT(r.id) AS review_count " +
                     "FROM products p " +
                     "LEFT JOIN categories c ON p.category_id = c.id " +
                     "LEFT JOIN reviews r ON r.product_id = p.id AND r.is_approved = true " +
                     "WHERE p.category_id = ? AND p.is_active = true " +
                     "GROUP BY p.id " +
                     "ORDER BY p.created_at DESC LIMIT ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, categoryId);
            ps.setInt(2, limit);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    products.add(mapRow(rs));
                }
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return products;
    }

    public boolean create(Product product) {
        String sql = "INSERT INTO products (name, slug, description, price, sale_price, stock, category_id, image_url, is_featured, is_active) " +
                     "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, product.getName());
            ps.setString(2, SlugUtil.toSlug(product.getName()));
            ps.setString(3, product.getDescription());
            ps.setDouble(4, product.getPrice());
            ps.setDouble(5, product.getSalePrice());
            ps.setInt(6, product.getStock());
            ps.setInt(7, product.getCategoryId());
            ps.setString(8, product.getImageUrl());
            ps.setBoolean(9, product.isFeatured());
            ps.setBoolean(10, product.isActive());
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return false;
    }

    public boolean update(Product product) {
        String sql = "UPDATE products SET name = ?, slug = ?, description = ?, price = ?, sale_price = ?, stock = ?, " +
                     "category_id = ?, image_url = ?, is_featured = ?, is_active = ?, updated_at = NOW() WHERE id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, product.getName());
            ps.setString(2, SlugUtil.toSlug(product.getName()));
            ps.setString(3, product.getDescription());
            ps.setDouble(4, product.getPrice());
            ps.setDouble(5, product.getSalePrice());
            ps.setInt(6, product.getStock());
            ps.setInt(7, product.getCategoryId());
            ps.setString(8, product.getImageUrl());
            ps.setBoolean(9, product.isFeatured());
            ps.setBoolean(10, product.isActive());
            ps.setInt(11, product.getId());
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return false;
    }

    public boolean toggleActive(int productId, boolean isActive) {
        String sql = "UPDATE products SET is_active = ?, updated_at = NOW() WHERE id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setBoolean(1, isActive);
            ps.setInt(2, productId);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return false;
    }

    public boolean updateStock(int productId, int quantity) {
        String sql = "UPDATE products SET stock = stock - ?, updated_at = NOW() WHERE id = ? AND stock >= ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, quantity);
            ps.setInt(2, productId);
            ps.setInt(3, quantity);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return false;
    }

    public int countAll(String category, String search, boolean activeOnly) {
        StringBuilder sql = new StringBuilder();
        List<Object> params = new ArrayList<>();

        sql.append("SELECT COUNT(DISTINCT p.id) FROM products p ");
        sql.append("LEFT JOIN categories c ON p.category_id = c.id ");
        sql.append("WHERE 1=1 ");

        if (activeOnly) {
            sql.append("AND p.is_active = true ");
        }
        if (category != null && !category.isEmpty()) {
            sql.append("AND c.slug = ? ");
            params.add(category);
        }
        if (search != null && !search.isEmpty()) {
            sql.append("AND (p.name LIKE ? OR p.description LIKE ?) ");
            params.add("%" + search + "%");
            params.add("%" + search + "%");
        }

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql.toString())) {
            for (int i = 0; i < params.size(); i++) {
                ps.setString(i + 1, (String) params.get(i));
            }
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return rs.getInt(1);
                }
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return 0;
    }

    public List<Product> findTopSelling(int limit) {
        List<Product> products = new ArrayList<>();
        String sql = "SELECT p.*, c.name AS category_name, " +
                     "COALESCE(AVG(r.rating), 0) AS average_rating, COUNT(DISTINCT r.id) AS review_count " +
                     "FROM products p " +
                     "LEFT JOIN categories c ON p.category_id = c.id " +
                     "LEFT JOIN reviews r ON r.product_id = p.id AND r.is_approved = true " +
                     "INNER JOIN order_items oi ON oi.product_id = p.id " +
                     "WHERE p.is_active = true " +
                     "GROUP BY p.id " +
                     "ORDER BY COUNT(oi.id) DESC LIMIT ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, limit);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    products.add(mapRow(rs));
                }
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return products;
    }
}
