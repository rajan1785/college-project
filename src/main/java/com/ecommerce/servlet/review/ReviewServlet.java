package com.ecommerce.servlet.review;

import com.ecommerce.dao.ReviewDAO;
import com.ecommerce.model.Review;
import com.ecommerce.model.User;
import com.ecommerce.util.JsonUtil;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

@WebServlet("/api/reviews")
public class ReviewServlet extends HttpServlet {

    private final ReviewDAO reviewDAO = new ReviewDAO();

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            User user = (User) request.getSession().getAttribute("user");

            Map<String, Object> body = JsonUtil.parseRequestBody(request);
            int productId = ((Number) body.get("productId")).intValue();
            int rating = ((Number) body.get("rating")).intValue();
            String comment = (String) body.get("comment");

            if (rating < 1 || rating > 5) {
                JsonUtil.sendError(response, 400, "Rating must be between 1 and 5.");
                return;
            }

            Review review = new Review();
            review.setUserId(user.getId());
            review.setUserName(user.getName());
            review.setProductId(productId);
            review.setRating(rating);
            review.setComment(comment != null ? comment : "");
            review.setApproved(false);

            reviewDAO.create(review);

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("message", "Review submitted successfully. It will be visible after approval.");

            JsonUtil.sendJsonResponse(response, 201, result);
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }
}
