import express from "express";

import { Secret } from "./types";

import { db } from "./db"

import { changeRequests } from "./changeRequest";

import cors from "cors";


const app = express();
app.use(cors());
app.use(express.json());

let secrets: Secret[] = [];

let auditLogs: any[] = [];

app.use(express.json());
app.get("/", (req, res) => {
    res.send("Server is running");
})

app.listen(3000, () => {
    console.log("Server running on port 3000");

})
/*“PUT is used for creating or updating a resource at a specific identifier (like /secrets/:key). It is idempotent, meaning repeated 
requests produce the same result.
POST is used to create new resources where the server assigns the identifier.” */

app.put("/secrets/:key", (req, res) => {
    const { key } = req.params;
    const { value } = req.body;

    if (!value) {
        return res.status(400).json({ message: "Value is required" });
    }
    if (key.includes("PROD")) {
        auditLogs.push({
            action: "CHANGE_REQUEST_CREATED",
            key,
            time: new Date()
        });

        const newRequest = {
            id: changeRequests.length + 1,
            key,
            value,
            status: "pending"
        }
        changeRequests.push(newRequest);



        return res.json({
            message: "Change request created and pending approval",
            request: newRequest
        })

    }
    // secrets.forEach((s) => {

    //     if (s.key === key && s.isCurrent) {
    //         s.isCurrent = false;
    //     }

    // });

    db.run(
        `UPDATE secrets set isCurrent = false where key = ?`, [key]
    );
    db.get(
        `SELECT COUNT(*) as count FROM secrets WHERE key = ?`,
        [key],
        (err, row: any) => {
            const version = (row?.count || 0) + 1;
            const encryptedValue = Buffer.from(value).toString("base64");
            db.run(
                `INSERT INTO secrets (key, value, version, isCurrent) VALUES (?, ?, ?, ?)`,
                [key, encryptedValue, version, true]
            );

            auditLogs.push({
                action: "Secret_Created",
                key,
                time: new Date()
            });

            res.json({
                message: "Secret Stored Successfully",
                key,
                version,
            });
        }
    )

});

app.get("/secrets/:key", (req, res) => {
    const { key } = req.params;

    db.get(
        `SELECT * FROM secrets WHERE key = ? AND isCurrent = 1`,
        [key],
        (err, row: any) => {
            if (err) {
                return res.status(500).json({ message: "DB error" });
            }

            if (!row) {
                return res.status(404).json({ message: "Secret not found" });
            }

            const decryptedValue = Buffer.from(row.value, "base64").toString();
            auditLogs.push({
                action: "SECRET_READ",
                key,
                time: new Date()
            });

            return res.json({
                key,
                value: decryptedValue,
            })

        }



    )



    // const secret = secrets.find((s) => s.key === key && s.isCurrent);
    // if (!secret) {
    //     return res.status(404).json({ message: "Secret not found" });
    // }

    // const decreptedValue = Buffer.from(secret.value, "base64").toString();




})

app.get("/secrets", (req, res) => {

    const result =
        secrets.filter((s) => s.isCurrent)
            .map((s) => ({
                key: s.key,
                version: s.version,
            }));
    return res.json(result);

})

app.delete("/secrets/:key", (req, res) => {
    const { key } = req.params;
    secrets = secrets.filter((s) => s.key !== key);

    auditLogs.push({
        action: "SECRET_DELETED",
        key,
        time: new Date()
    });

    res.json({ message: "Secret deleted successfully" });

});

app.get("/change-requests", (req, res) => {
    res.json(changeRequests)
});

app.post("/change-request/:id/approve", (req, res) => {

    const id = Number(req.params.id);

    const result = changeRequests.find(r => r.id === id);

    if (!result) {
        return res.status(404).json({ message: "Request not found" });
    }

    result.status = "approved";

    auditLogs.push({
        action: "SECRET_APPROVED",
        key: result.key,
        time: new Date()
    });

    secrets.forEach((s) => {
        if (s.key === result.key && s.isCurrent) {
            s.isCurrent = false;
        }
    });

    const version = secrets.filter((s) => s.key === result.key).length + 1;
    const encriptedValue = Buffer.from(result.value).toString("base64");

    const newSecret: Secret = {
        key: result.key,
        value: encriptedValue,
        version,
        isCurrent: true
    }

    secrets.push(newSecret);
    return res.json({
        message: "Request approved and secret stored",
    });
});
app.get("/auditLogs", (req, res) => {
    res.json(auditLogs);

})