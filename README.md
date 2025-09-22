# Inventory Management System for SMEs

A tiny, production-ready inventory management system built with Node.js and Express. Perfect for small to medium enterprises that need a simple, reliable inventory tracking solution.

## Features

- **Product Management**: Add, view, and manage products with SKU, unit, and reorder levels
- **Stock Tracking**: Record stock movements (in/out) with timestamps
- **Low Stock Alerts**: Automatic alerts when inventory falls below reorder levels
- **Responsive Web Interface**: Clean, modern UI that works on desktop and mobile
- **RESTful API**: Complete API for integration with other systems

## Tech Stack

- **Backend**: Node.js + Express (plain JavaScript)
- **Frontend**: HTML + CSS (no frameworks)
- **Storage**: In-memory arrays (no database required)
- **Deployment**: Ready for Google Cloud Platform

## Quick Start

### Local Development

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the server**:
   ```bash
   npm start
   ```

3. **Open your browser**:
   Navigate to `http://localhost:8080`

### Production Deployment (Google Cloud)

1. **Upload files** to your GCE instance
2. **Run the startup script**:
   ```bash
   chmod +x startup.sh
   ./startup.sh
   ```
3. **Configure load balancer** to route traffic to port 8080

## API Endpoints

### Products

- `POST /api/products` - Create a new product
- `GET /api/products` - List all products with current stock levels

### Stock Management

- `POST /api/stock/in` - Record stock in movement
- `POST /api/stock/out` - Record stock out movement
- `GET /api/stock/level?product_id=1` - Get current stock level for a product

### Alerts

- `GET /api/alerts/low-stock` - Get products with low stock

## API Testing with cURL

### Create a Product
```bash
curl -X POST http://localhost:8080/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Wireless Mouse",
    "sku": "WM-001",
    "unit": "pieces",
    "reorder_level": 10
  }'
```

### List Products
```bash
curl http://localhost:8080/api/products
```

### Stock In
```bash
curl -X POST http://localhost:8080/api/stock/in \
  -H "Content-Type: application/json" \
  -d '{
    "product_id": 1,
    "qty": 50
  }'
```

### Stock Out
```bash
curl -X POST http://localhost:8080/api/stock/out \
  -H "Content-Type: application/json" \
  -d '{
    "product_id": 1,
    "qty": 5
  }'
```

### Check Stock Level
```bash
curl "http://localhost:8080/api/stock/level?product_id=1"
```

### Get Low Stock Alerts
```bash
curl http://localhost:8080/api/alerts/low-stock
```

## Web Interface

The system includes three main pages:

1. **Dashboard** (`/`) - Overview with quick actions and low stock alerts
2. **Products** (`/products.html`) - Add products and view product list
3. **Stock** (`/stock.html`) - Record stock movements and check levels

## Project Structure

```
/
├── package.json          # Dependencies and scripts
├── server.js             # Main server file with API routes
├── startup.sh            # GCE deployment script
├── inventory.service     # Systemd service file
├── README.md            # This file
└── public/              # Static web files
    ├── index.html       # Dashboard page
    ├── products.html    # Product management page
    ├── stock.html       # Stock management page
    └── styles.css       # Responsive CSS styles
```

## Data Model

### Product
- `id`: Unique identifier (auto-generated)
- `name`: Product name
- `sku`: Stock Keeping Unit (unique)
- `unit`: Measurement unit (pieces, kg, liters, etc.)
- `reorder_level`: Minimum stock level before alert
- `created_at`: Creation timestamp

### Stock Movement
- `id`: Unique identifier (timestamp-based)
- `product_id`: Reference to product
- `qty`: Quantity moved
- `type`: Movement type ('in' or 'out')
- `timestamp`: Movement timestamp

## Configuration

The server runs on port 8080 by default. To change the port, set the `PORT` environment variable:

```bash
PORT=3000 npm start
```

## Health Checks

The server listens on `0.0.0.0:8080` to support Google Cloud health checks. The root endpoint serves the dashboard page.

## Error Handling

All API endpoints return appropriate HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `500` - Internal Server Error

Error responses include a descriptive message:
```json
{
  "error": "Product ID and quantity are required"
}
```

## Limitations

- **In-memory storage**: Data is lost when the server restarts
- **Single instance**: No clustering or load balancing built-in
- **No authentication**: All endpoints are public
- **No persistence**: Consider adding a database for production use

## Production Considerations

For production deployment, consider:

1. **Database integration**: Replace in-memory storage with PostgreSQL/MongoDB
2. **Authentication**: Add user authentication and authorization
3. **Logging**: Implement proper logging with Winston or similar
4. **Monitoring**: Add health check endpoints and monitoring
5. **Backup**: Implement data backup and recovery procedures
6. **Security**: Add rate limiting, CORS, and input sanitization

## License

MIT License - feel free to use this code for your own projects.

## Support

This is a demo application. For production use, consider adding proper error handling, logging, and database persistence based on your specific requirements.
