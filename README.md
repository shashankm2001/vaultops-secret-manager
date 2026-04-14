VaultOps Secret Manager

This project implements a simplified version of a Secret Management System inspired by VaultOps. It supports secure storage, versioning, approval workflows, audit logging, and a basic frontend for interaction.

Encryption Architecture
Production level
A data key encrypts the secret (AES-256)
The data key is encrypted using a KMS master key
Only the encrypted data key is stored

In This Implementation 
Base64 encoding is used as a placeholder
No real encryption is applied
 A mock KMS is not implemented due to time constraints
In production, this would be replaced with AES-256 + KMS integration.
Access Control Model
The full system requires a policy-based access control model:
•	Permissions based on user/service identity
•	Environment-level restrictions
•	Key pattern matching (e.g., DB_*)
In this implementation:
•	Access control is not implemented
•	All APIs are open for simplicity
Audit Chain
In production:
•	Each audit log entry contains a chain hash
•	chain_hash = SHA256(prev_hash + event data)
•	Ensures tamper-evident logging
In this implementation:
•	Audit logs are stored in memory
•	No hash chain implemented
Future improvement: Add tamper-evident audit logging.
Approval Workflow
Implemented:
•	Production keys (PROD_*) require approval
•	Change request is created instead of direct update
•	Approval API applies the change
Flow:
PUT (PROD key)
   ↓
Create Change Request
   ↓
Approve API
   ↓
Secret stored in DB


Limitations:
•	No expiry job 
•	No role-based approval restriction

Cache Tradeoffs
•	Redis cache stores decrypted secrets
•	Improves read performance
Tradeoffs:
•	Faster reads
•	Slight security risk (plaintext in cache)
In this implementation:
•	No caching layer implemented

Running Locally
Backend
cd vaultops-backend
npm install
npx ts-node src/index.ts
Runs on:
http://localhost:3000




Frontend
cd secret-manager-frontend
npm install
npm run dev
Runs on: http://localhost:5173
Database
•	SQLite is used for simplicity
•	Database file: secrets.db
•	Tables are auto-created on startup
Known Limitations
•	No real encryption (only Base64)
•	No PostgreSQL / Redis
•	No policy-based access control
•	No audit chain hashing
•	No background jobs (expiry)
•	Partial DB migration (only secrets table)
•	Simplified frontend (single page)







Future Improvements
•	Implement AES-256 encryption with mock KMS
•	Add PostgreSQL + Redis (Docker setup)
•	Full RBAC policy engine
•	Tamper-proof audit logs
•	Cache layer for performance  
•	Full frontend dashboard                                                                                                                                                                                                                                             


Author
       Shashank M
      

