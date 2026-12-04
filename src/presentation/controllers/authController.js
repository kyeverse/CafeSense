
const authService = require('../../business/services/authService');
const userService = require('../../business/services/userService');
const ApiResponse = require('../../config/utils/apiResponse');

class AuthController {

    // POST /auth/register
    async register(req, res, next) {
        try {
            const {
                fullName,
                username,
                email,
                password,
                confirmPassword
            } = req.body;

            if (password !== confirmPassword) {
                return ApiResponse.error(
                    res,
                    'Password and confirmation password do not match.',
                    400
                );
            }

            // All public registrations receive Staff access.
            const newUser = await userService.createUser({
                fullName,
                username,
                email,
                password,
                role: 'Staff'
            });

            return ApiResponse.success(
                res,
                { user: newUser },
                'Account created successfully. You can now log in.',
                201
            );

        } catch (error) {
            next(error);
        }
    }

    // POST /auth/login
    async login(req, res, next) {
        try {
            const { identifier, password } = req.body;

            const { token, user } = await authService.login(
                identifier,
                password
            );

            res.cookie('cafeSenseToken', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                maxAge: 8 * 60 * 60 * 1000,
                path: '/'
            });

            return ApiResponse.success(
                res,
                { user },
                'Login successful'
            );

        } catch (error) {
            next(error);
        }
    }

    // GET /auth/me
    async getCurrentUser(req, res, next) {
        try {
            const user = await authService.getCurrentUser(
                req.user.id
            );

            return ApiResponse.success(
                res,
                { user },
                'User information retrieved successfully'
            );

        } catch (error) {
            next(error);
        }
    }

    // POST /auth/reset-password
    async resetPassword(req, res, next) {
        try {
            const {
                identifier,
                newPassword,
                confirmPassword
            } = req.body;

            await authService.resetPassword(
                identifier,
                newPassword,
                confirmPassword
            );

            return ApiResponse.success(
                res,
                null,
                'Password reset successful. You can now log in using your new password.'
            );

        } catch (error) {
            next(error);
        }
    }

    // POST /auth/logout
    logout(req, res) {
        res.clearCookie('cafeSenseToken', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/'
        });

        return ApiResponse.success(
            res,
            null,
            'Logout successful'
        );
    }
}

module.exports = new AuthController();
