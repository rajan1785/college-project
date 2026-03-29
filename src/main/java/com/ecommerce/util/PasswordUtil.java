package com.ecommerce.util;

import org.mindrot.jbcrypt.BCrypt;

public class PasswordUtil {

    private PasswordUtil() {
        // Utility class — prevent instantiation
    }

    /**
     * Hashes a plain-text password using BCrypt.
     *
     * @param plain the plain-text password
     * @return the BCrypt hash
     */
    public static String hashPassword(String plain) {
        return BCrypt.hashpw(plain, BCrypt.gensalt());
    }

    /**
     * Checks whether a plain-text password matches a BCrypt hash.
     *
     * @param plain  the plain-text password
     * @param hashed the BCrypt hash to check against
     * @return true if the password matches, false otherwise
     */
    public static boolean checkPassword(String plain, String hashed) {
        return BCrypt.checkpw(plain, hashed);
    }
}
