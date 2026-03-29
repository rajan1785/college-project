package com.ecommerce.servlet.admin;

import com.ecommerce.dao.ProductDAO;
import com.ecommerce.model.Product;
import com.ecommerce.util.JsonUtil;
import com.ecommerce.util.SlugUtil;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@WebServlet("/api/admin/products/*")
public class AdminProductServlet extends HttpServlet {

    private final ProductDAO productDAO = new ProductDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            String pathInfo = request.getPathInfo();

            if (pathInfo != null && !pathInfo.equals("/")) {
                String idStr = pathInfo.substring(1);
                int productId;
                try {
                    productId = Integer.parseInt(idStr);
                } catch (NumberFormatException e) {
                    JsonUtil.sendError(response, 400, "Invalid product ID.");
                    return;
                }

                Product product = productDAO.findById(productId);
                if (product == null) {
                    JsonUtil.sendError(response, 404, "Product not found.");
                    return;
                }

                JsonUtil.sendJsonResponse(response, 200, product);
            } else {
                int page = 1;
                int size = 12;
                String sort = "newest";
                String category = request.getParameter("category");
                String search = request.getParameter("search");

                try {
                    String pageParam = request.getParameter("page");
                    if (pageParam != null) page = Integer.parseInt(pageParam);
                } catch (NumberFormatException ignored) {
                }

                try {
                    String sizeParam = request.getParameter("size");
                    if (sizeParam != null) size = Integer.parseInt(sizeParam);
                } catch (NumberFormatException ignored) {
                }

                String sortParam = request.getParameter("sort");
                if (sortParam != null && !sortParam.isEmpty()) sort = sortParam;

                List<Product> products = productDAO.findAll(page, size, sort, category, search, false);
                int total = productDAO.countAll(category, search, false);
                int totalPages = (int) Math.ceil((double) total / size);

                Map<String, Object> result = new HashMap<>();
                result.put("products", products);
                result.put("total", total);
                result.put("page", page);
                result.put("totalPages", totalPages);

                JsonUtil.sendJsonResponse(response, 200, result);
            }
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            Map<String, Object> body = JsonUtil.parseRequestBody(request);

            Product product = new Product();
            product.setName((String) body.get("name"));
            product.setSlug(SlugUtil.toSlug((String) body.get("name")));
            product.setDescription((String) body.get("description"));
            product.setPrice(((Number) body.get("price")).doubleValue());
            product.setSalePrice(body.get("salePrice") != null ? ((Number) body.get("salePrice")).doubleValue() : 0);
            product.setStock(body.get("stock") != null ? ((Number) body.get("stock")).intValue() : 0);
            product.setCategoryId(body.get("categoryId") != null ? ((Number) body.get("categoryId")).intValue() : 0);
            product.setImageUrl(body.get("imageUrl") != null ? (String) body.get("imageUrl") : "");
            product.setFeatured(body.get("featured") != null && (Boolean) body.get("featured"));
            product.setActive(body.get("active") != null ? (Boolean) body.get("active") : true);

            if (body.get("slug") != null && !((String) body.get("slug")).isEmpty()) {
                product.setSlug((String) body.get("slug"));
            }

            productDAO.create(product);

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("message", "Product created successfully.");

            JsonUtil.sendJsonResponse(response, 201, result);
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }

    @Override
    protected void doPut(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            String pathInfo = request.getPathInfo();
            if (pathInfo == null || pathInfo.equals("/")) {
                JsonUtil.sendError(response, 400, "Product ID is required.");
                return;
            }

            int productId;
            try {
                productId = Integer.parseInt(pathInfo.substring(1));
            } catch (NumberFormatException e) {
                JsonUtil.sendError(response, 400, "Invalid product ID.");
                return;
            }

            Product product = productDAO.findById(productId);
            if (product == null) {
                JsonUtil.sendError(response, 404, "Product not found.");
                return;
            }

            Map<String, Object> body = JsonUtil.parseRequestBody(request);

            if (body.containsKey("name")) {
                product.setName((String) body.get("name"));
                if (!body.containsKey("slug")) {
                    product.setSlug(SlugUtil.toSlug((String) body.get("name")));
                }
            }
            if (body.containsKey("slug")) product.setSlug((String) body.get("slug"));
            if (body.containsKey("description")) product.setDescription((String) body.get("description"));
            if (body.containsKey("price")) product.setPrice(((Number) body.get("price")).doubleValue());
            if (body.containsKey("salePrice")) product.setSalePrice(((Number) body.get("salePrice")).doubleValue());
            if (body.containsKey("stock")) product.setStock(((Number) body.get("stock")).intValue());
            if (body.containsKey("categoryId")) product.setCategoryId(((Number) body.get("categoryId")).intValue());
            if (body.containsKey("imageUrl")) product.setImageUrl((String) body.get("imageUrl"));
            if (body.containsKey("featured")) product.setFeatured((Boolean) body.get("featured"));
            if (body.containsKey("active")) product.setActive((Boolean) body.get("active"));

            productDAO.update(product);

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("message", "Product updated successfully.");

            JsonUtil.sendJsonResponse(response, 200, result);
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }

    @Override
    protected void doDelete(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            String pathInfo = request.getPathInfo();
            if (pathInfo == null || pathInfo.equals("/")) {
                JsonUtil.sendError(response, 400, "Product ID is required.");
                return;
            }

            int productId;
            try {
                productId = Integer.parseInt(pathInfo.substring(1));
            } catch (NumberFormatException e) {
                JsonUtil.sendError(response, 400, "Invalid product ID.");
                return;
            }

            Product product = productDAO.findById(productId);
            if (product == null) {
                JsonUtil.sendError(response, 404, "Product not found.");
                return;
            }

            productDAO.toggleActive(productId, false);

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("message", "Product deactivated successfully.");

            JsonUtil.sendJsonResponse(response, 200, result);
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }
}
