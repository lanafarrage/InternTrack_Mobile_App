# API endpoints

Base path: `/api`. Requests and responses are JSON.

| Method | Path | Login required | Purpose | Success |
|---|---|---|---|---|
| GET | `/health` | No | Check that the server runs | 200 |
| POST | `/auth/register` | No | Create an account, returns token and user | 201 |
| POST | `/auth/login` | No | Log in, returns token and user | 200 |
| GET | `/applications` | Yes | List your applications, newest first | 200 |
| GET | `/applications/:id` | Yes, owner only | One application | 200 |
| POST | `/applications` | Yes | Create an application | 201 |
| PUT | `/applications/:id` | Yes, owner only | Update an application (send all fields) | 200 |
| DELETE | `/applications/:id` | Yes, owner only | Delete an application | 200 |

Protected routes need the header `Authorization: Bearer <token>`. Tokens last 7 days.

## Bodies

Register: `{ "name", "email", "password" }`. Log in: `{ "email", "password" }`.

Create and update:

```json
{
  "company": "Spotify",
  "position": "Mobile Developer Intern",
  "location": "Stockholm",
  "status": "Applied",
  "deadline": "2027-01-30",
  "notes": ""
}
```

`status` is one of Interested, Applied, Interview, Accepted, Rejected. Use `""` for no deadline.

## Responses

Success: `{ "data": ... }`

Error: `{ "error": { "message": "...", "fields": { "email": "..." } } }`.
`fields` is only present when specific fields are at fault.

| Status | Meaning |
|---|---|
| 400 | Invalid input or malformed JSON |
| 401 | Missing, invalid or expired token, or wrong login details |
| 403 | The application belongs to another user |
| 404 | The application or route does not exist |
| 409 | The email already has an account |
| 413 | The request body is too large |
| 500 | Unexpected error (details are only in the server log) |
