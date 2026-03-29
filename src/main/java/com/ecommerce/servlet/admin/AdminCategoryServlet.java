package com.ecommerce.servlet.admin;

import com.ecommerce.dao.CategoryDAO;
import com.ecommerce.model.Category;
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

@WebServlet("/api/admin/categories/*")
public class AdminCategoryServlet extends HttpServlet {

    private final CategoryDAO categoryDAO = new CategoryDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            String pathInfo = request.getPathInfo();

            if (pathInfo != null && !pathInfo.equals("/")) {
                String idStr = pathInfo.substring(1);
                int categoryId;
                try {
                    categoryId = Integer.parseInt(idStr);
                } catch (NumberFormatException e) {
                    JsonUtil.sendError(response, 400, "Invalid category ID.");
                    return;
                }

                Category category = categoryDAO.findById(categoryId);
                if (category == null) {
                    JsonUtil.sendError(response, 404, "Category not found.");
                    return;
                }

                JsonUtil.sendJsonResponse(response, 200, category);
            } else {
                List<Category> categories = categoryDAO.findAll(false);

                Map<String, Object> result = new HashMap<>();
                result.put("categories", categories);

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

            Category category = new Category();
            category.setName((String) body.get("name"));
            category.setSlug(SlugUtil.toSlug((String) body.get("name")));
            category.setDescription(body.get("description") != null ? (String) body.get("description") : "");
            category.setImageUrl(body.get("imageUrl") != null ? (String) body.get("imageUrl") : "");
            category.setParentId(body.get("parentId") != null ? ((Number) body.get("parentId")).intValue() : 0);
            category.setActive(body.get("active") != null ? (Boolean) body.get("active") : true);

            if (body.get("slug") != null && !((String) body.get("slug")).isEmpty()) {
                category.setSlug((String) body.get("slug"));
            }

            categoryDAO.create(category);

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("message", "Category created successfully.");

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
                JsonUtil.sendError(response, 400, "Category ID is required.");
                return;
            }

            int categoryId;
            try {
                categoryId = Integer.parseInt(pathInfo.substring(1));
            } catch (NumberFormatException e) {
                JsonUtil.sendError(response, 400, "Invalid category ID.");
                return;
            }

            Category category = categoryDAO.findById(categoryId);
            if (category == null) {
                JsonUtil.sendError(response, 404, "Category not found.");
                return;
            }

            Map<String, Object> body = JsonUtil.parseRequestBody(request);

            if (body.containsKey("name")) {
                category.setName((String) body.get("name"));
                if (!body.containsKey("slug")) {
                    category.setSlug(SlugUtil.toSlug((String) body.get("name")));
                }
            }
            if (body.containsKey("slug")) category.setSlug((String) body.get("slug"));
            if (body.containsKey("description")) category.setDescription((String) body.get("description"));
            if (body.containsKey("imageUrl")) category.setImageUrl((String) body.get("imageUrl"));
            if (body.containsKey("parentId")) category.setParentId(((Number) body.get("parentId")).intValue());
            if (body.containsKey("active")) category.setActive((Boolean) body.get("active"));

            categoryDAO.update(category);

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("message", "Category updated successfully.");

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
                JsonUtil.sendError(response, 400, "Category ID is required.");
                return;
            }

            int categoryId;
            try {
                categoryId = Integer.parseInt(pathInfo.substring(1));
            } catch (NumberFormatException e) {
                JsonUtil.sendError(response, 400, "Invalid category ID.");
                return;
            }

            Category category = categoryDAO.findById(categoryId);
            if (category == null) {
                JsonUtil.sendError(response, 404, "Category not found.");
                return;
            }

            categoryDAO.toggleActive(categoryId, false);

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("message", "Category deactivated successfully.");

            JsonUtil.sendJsonResponse(response, 200, result);
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }
}
