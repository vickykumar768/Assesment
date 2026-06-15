# Setup Instructions


### 5. Build for Production

```bash

npm run build
npm run start
npm run api
```

Output is generated in `dist/assignment/`.

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `json-server` won't start | Ensure you're using Node 16+. If using Node 18+, run `npm install json-server@latest` |
| Port 3000 in use | Kill the process using port 3000 or change the port in `package.json` |
| Port 4200 in use | Run `ng serve --port 4201` |
| Login doesn't work | Ensure JSON Server is running on port 3000 |
| Build errors | Run `npm ci` to clean install dependencies |


