package com.ecommerce.servlet.user;

import com.ecommerce.dao.WishlistDAO;
import com.ecommerce.model.User;
import com.ecommerce.util.JsonUtil;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@WebServlet("/api/wishlist")
public class WishlistServlet extends HttpServlet {

    private final WishlistDAO wishlistDAO = new WishlistDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            User user = (User) request.getSession().getAttribute("user");
            List<?> wishlist = wishlistDAO.findByUserId(user.getId());

            Map<String, Object> result = new HashMap<>();
            result.put("wishlist", wishlist);

            JsonUtil.sendJsonResponse(response, 200, result);
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            User user = (User) request.getSession().getAttribute("user");

            Map<String, Object> body = JsonUtil.parseRequestBody(request);
            int productId = ((Number) body.get("productId")).intValue();
            String action = (String) body.get("action");

            if (action == null || action.isEmpty()) {
                JsonUtil.sendError(response, 400, "Action is required (add or remove).");
                return;
            }

            Map<String, Object> result = new HashMap<>();

            switch (action) {
                case "add":
                    wishlistDAO.add(user.getId(), productId);
                    result.put("success", true);
                    result.put("message", "Added to wishlist.");
                    break;
                case "remove":
                    wishlistDAO.remove(user.getId(), productId);
                    result.put("success", true);
                    result.put("message", "Removed from wishlist.");
                    break;
                default:
                    JsonUtil.sendError(response, 400, "Invalid action: " + action);
                    return;
            }

            JsonUtil.sendJsonResponse(response, 200, result);
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }
}
