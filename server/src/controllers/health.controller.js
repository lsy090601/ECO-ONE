/**
 * Health check controller
 * Demonstrates: Basic controller structure (receives req, res, handles response)
 */
export async function checkHealth(req, res) {
  res.json({
    success: true,
    data: {
      status: 'OK',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV,
    },
  });
}
