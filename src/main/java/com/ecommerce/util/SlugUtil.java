package com.ecommerce.util;

import java.text.Normalizer;
import java.util.regex.Pattern;

public class SlugUtil {

    private static final Pattern NON_LATIN = Pattern.compile("[^\\w-]");
    private static final Pattern WHITESPACE = Pattern.compile("[\\s]+");
    private static final Pattern EDGE_HYPHENS = Pattern.compile("(^-|-$)");
    private static final Pattern MULTIPLE_HYPHENS = Pattern.compile("-{2,}");

    private SlugUtil() {
        // Utility class — prevent instantiation
    }

    /**
     * Converts a text string into a URL-friendly slug.
     * <p>
     * Example: "Hello World! @2024" becomes "hello-world-2024"
     *
     * @param text the input text
     * @return a lowercase, hyphen-separated slug with no special characters
     */
    public static String toSlug(String text) {
        if (text == null || text.isEmpty()) {
            return "";
        }
        String slug = text.toLowerCase().trim();
        // Normalize unicode characters
        slug = Normalizer.normalize(slug, Normalizer.Form.NFD);
        // Replace whitespace with hyphens
        slug = WHITESPACE.matcher(slug).replaceAll("-");
        // Remove non-latin characters (keep word chars and hyphens)
        slug = NON_LATIN.matcher(slug).replaceAll("");
        // Collapse multiple hyphens
        slug = MULTIPLE_HYPHENS.matcher(slug).replaceAll("-");
        // Trim leading/trailing hyphens
        slug = EDGE_HYPHENS.matcher(slug).replaceAll("");
        return slug;
    }
}
