package com.ecommerce.servlet.admin;

import com.ecommerce.dao.ReviewDAO;
import com.ecommerce.model.Review;
import com.ecommerce.util.JsonUtil;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@WebServlet("/api/admin/reviews")
public class AdminReviewServlet extends HttpServlet {

    private final ReviewDAO reviewDAO = new ReviewDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            int page = 1;
            int pageSize = 10;

            try {
                String pageParam = request.getParameter("page");
                if (pageParam != null) page = Integer.parseInt(pageParam);
            } catch (NumberFormatException ignored) {
            }

            try {
                String sizeParam = request.getParameter("size");
                if (sizeParam != null) pageSize = Integer.parseInt(sizeParam);
            } catch (NumberFormatException ignored) {
            }

            List<Review> reviews = reviewDAO.findPending(page, pageSize);

            Map<String, Object> result = new HashMap<>();
            result.put("reviews", reviews);

            JsonUtil.sendJsonResponse(response, 200, result);
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }

    @Override
    protected void doPut(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            Map<String, Object> body = JsonUtil.parseRequestBody(request);
            int reviewId = ((Number) body.get("reviewId")).intValue();
            boolean approved = (Boolean) body.get("approved");

            if (approved) {
                reviewDAO.approve(reviewId, true);
            } else {
                reviewDAO.delete(reviewId);
            }

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("message", approved ? "Review approved." : "Review rejected.");

            JsonUtil.sendJsonResponse(response, 200, result);
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }

    @Override
    protected void doDelete(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            Map<String, Object> body = JsonUtil.parseRequestBody(request);
            int reviewId = ((Number) body.get("reviewId")).intValue();

            reviewDAO.delete(reviewId);

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("message", "Review deleted.");

            JsonUtil.sendJsonResponse(response, 200, result);
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }
}
