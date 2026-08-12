import dotenv from "dotenv";
import nodemailer from "nodemailer";
import path from "path";
import { fileURLToPath } from "url";

// ======================================================
// LOAD ENVIRONMENT VARIABLES
// ======================================================

dotenv.config();

// ======================================================
// CURRENT FILE PATH
// ======================================================

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ======================================================
// EMAIL CONFIGURATION
// ======================================================

const emailConfigured =
    Boolean(
        process.env.EMAIL_USER &&
        process.env.EMAIL_APP_PASSWORD
    );

// ======================================================
// CREATE GMAIL TRANSPORTER
// ======================================================

const transporter =
    emailConfigured
        ? nodemailer.createTransport({
            service: "gmail",

            auth: {
                user:
                    process.env.EMAIL_USER,

                pass:
                    process.env.EMAIL_APP_PASSWORD,
            },
        })
        : null;

// ======================================================
// EMAIL SERVICE STATUS
// ======================================================

if (transporter) {
    transporter
        .verify()
        .then(() => {
            console.log(
                "EMAIL SERVICE: Gmail connection successful"
            );
        })
        .catch((error) => {
            console.error(
                "EMAIL SERVICE: Gmail connection failed:",
                error.message
            );
        });
} else {
    console.warn(
        "EMAIL SERVICE: EMAIL_USER or EMAIL_APP_PASSWORD is missing."
    );
}

// ======================================================
// SEND ORDER INVOICE
// ======================================================

export const sendOrderInvoiceEmail =
    async ({
        to,
        customerName,
        order,
    }) => {
        try {
            // --------------------------------------------------
            // CHECK EMAIL CONFIGURATION
            // --------------------------------------------------

            if (!transporter) {
                console.warn(
                    "EMAIL NOT CONFIGURED. Invoice email skipped."
                );

                return false;
            }

            // --------------------------------------------------
            // CHECK RECIPIENT
            // --------------------------------------------------

            if (!to) {
                console.warn(
                    "NO RECIPIENT EMAIL. Invoice email skipped."
                );

                return false;
            }

            console.log(
                `Sending invoice email to: ${to}`
            );

            // --------------------------------------------------
            // ORDER ITEMS HTML
            // --------------------------------------------------

            const itemsHtml =
                order.items
                    .map(
                        (item) => `
                            <tr>
                                <td style="
                                    padding:10px;
                                    border-bottom:1px solid #eee;
                                ">
                                    ${item.name}
                                </td>

                                <td style="
                                    padding:10px;
                                    border-bottom:1px solid #eee;
                                    text-align:center;
                                ">
                                    ${item.quantity}
                                </td>

                                <td style="
                                    padding:10px;
                                    border-bottom:1px solid #eee;
                                    text-align:right;
                                ">
                                    ₹${(
                                        item.price *
                                        item.quantity
                                    ).toLocaleString("en-IN")}
                                </td>
                            </tr>
                        `
                    )
                    .join("");

            // --------------------------------------------------
            // EMAIL HTML
            // --------------------------------------------------

            const html = `
                <!DOCTYPE html>

                <html>
                <head>
                    <meta charset="UTF-8">

                    <title>
                        CareBridge AI Invoice
                    </title>
                </head>

                <body style="
                    margin:0;
                    padding:0;
                    background:#f4f8f7;
                    font-family:Arial,sans-serif;
                    color:#263c39;
                ">

                    <div style="
                        max-width:700px;
                        margin:30px auto;
                        background:#ffffff;
                        border-radius:16px;
                        overflow:hidden;
                        box-shadow:
                            0 8px 30px rgba(0,0,0,.08);
                    ">

                        <div style="
                            background:#35a99b;
                            color:#ffffff;
                            padding:40px 30px;
                            text-align:center;
                            border-bottom:
                                5px solid #2a8a7e;
                        ">

                            <img
                                src="cid:logo"
                                alt="CareBridge AI"
                                style="
                                    max-width:80px;
                                    margin-bottom:15px;
                                    border-radius:50%;
                                    background:white;
                                    padding:10px;
                                "
                            />

                            <h1 style="
                                margin:0;
                                font-size:28px;
                                letter-spacing:1px;
                            ">
                                INVOICE
                            </h1>

                            <p style="
                                margin:8px 0 0;
                                font-size:16px;
                                opacity:0.9;
                            ">
                                CareBridge AI -
                                Every Child Deserves
                                the Right Care
                            </p>

                        </div>

                        <div style="
                            padding:40px 30px;
                        ">

                            <p style="
                                font-size:18px;
                                margin-bottom:20px;
                            ">
                                Hello
                                <strong>
                                    ${customerName || "Parent"}
                                </strong>,
                            </p>

                            <p style="
                                line-height:1.6;
                                color:#555;
                            ">
                                Thank you for shopping
                                with CareBridge AI.
                                Your payment has been
                                successfully processed.
                                Below are the details of
                                your order.
                            </p>

                            <table style="
                                width:100%;
                                margin:30px 0;
                                border-collapse:collapse;
                            ">

                                <tr>

                                    <td style="
                                        padding:15px;
                                        background:#f9fbfb;
                                        border:1px solid #e1e9e8;
                                        border-radius:8px 0 0 8px;
                                    ">

                                        <strong style="
                                            display:block;
                                            color:#888;
                                            font-size:12px;
                                            text-transform:uppercase;
                                        ">
                                            Order Number
                                        </strong>

                                        <span style="
                                            font-size:16px;
                                            font-weight:bold;
                                        ">
                                            ${order.orderNumber}
                                        </span>

                                    </td>

                                    <td style="
                                        padding:15px;
                                        background:#f9fbfb;
                                        border:1px solid #e1e9e8;
                                        border-left:none;
                                    ">

                                        <strong style="
                                            display:block;
                                            color:#888;
                                            font-size:12px;
                                            text-transform:uppercase;
                                        ">
                                            Invoice Number
                                        </strong>

                                        <span style="
                                            font-size:16px;
                                        ">
                                            ${order.invoiceNumber}
                                        </span>

                                    </td>

                                    <td style="
                                        padding:15px;
                                        background:#f9fbfb;
                                        border:1px solid #e1e9e8;
                                        border-left:none;
                                        border-radius:0 8px 8px 0;
                                    ">

                                        <strong style="
                                            display:block;
                                            color:#888;
                                            font-size:12px;
                                            text-transform:uppercase;
                                        ">
                                            Payment Status
                                        </strong>

                                        <span style="
                                            font-size:16px;
                                            color:#35a99b;
                                            font-weight:bold;
                                        ">
                                            ${order.paymentStatus.toUpperCase()}
                                        </span>

                                    </td>

                                </tr>

                            </table>

                            <h3 style="
                                border-bottom:
                                    2px solid #35a99b;
                                padding-bottom:10px;
                                margin-top:40px;
                                color:#35a99b;
                            ">
                                Order Summary
                            </h3>

                            <table style="
                                width:100%;
                                border-collapse:collapse;
                                margin-top:20px;
                            ">

                                <thead>

                                    <tr style="
                                        background-color:#f4f8f7;
                                    ">

                                        <th style="
                                            text-align:left;
                                            padding:12px 15px;
                                            border-bottom:
                                                2px solid #e1e9e8;
                                        ">
                                            Product
                                        </th>

                                        <th style="
                                            text-align:center;
                                            padding:12px 15px;
                                            border-bottom:
                                                2px solid #e1e9e8;
                                        ">
                                            Qty
                                        </th>

                                        <th style="
                                            text-align:right;
                                            padding:12px 15px;
                                            border-bottom:
                                                2px solid #e1e9e8;
                                        ">
                                            Price
                                        </th>

                                    </tr>

                                </thead>

                                <tbody>
                                    ${itemsHtml}
                                </tbody>

                            </table>

                            <div style="
                                margin-top:30px;
                                text-align:right;
                                padding:20px;
                                background:#f9fbfb;
                                border-radius:8px;
                                border:1px solid #e1e9e8;
                            ">

                                <p style="
                                    margin:5px 0;
                                    color:#666;
                                ">
                                    Subtotal:

                                    <strong style="
                                        color:#333;
                                    ">
                                        ₹${order.subtotal.toLocaleString("en-IN")}
                                    </strong>
                                </p>

                                <p style="
                                    margin:5px 0;
                                    color:#666;
                                    border-bottom:
                                        1px solid #e1e9e8;
                                    padding-bottom:15px;
                                ">
                                    Delivery:

                                    <strong style="
                                        color:#333;
                                    ">
                                        ₹${order.deliveryCharge.toLocaleString("en-IN")}
                                    </strong>
                                </p>

                                <h2 style="
                                    margin:15px 0 0;
                                    color:#35a99b;
                                    font-size:24px;
                                ">
                                    Total:
                                    ₹${order.total.toLocaleString("en-IN")}
                                </h2>

                            </div>

                            <h3 style="
                                border-bottom:
                                    2px solid #35a99b;
                                padding-bottom:10px;
                                margin-top:40px;
                                color:#35a99b;
                            ">
                                Delivery Address
                            </h3>

                            <div style="
                                padding:15px;
                                background:#f9fbfb;
                                border:1px solid #e1e9e8;
                                border-radius:8px;
                                line-height:1.6;
                            ">

                                <strong>
                                    ${order.deliveryAddress.fullName}
                                </strong>

                                <br>

                                ${order.deliveryAddress.addressLine}

                                <br>

                                ${order.deliveryAddress.city},
                                ${order.deliveryAddress.state}
                                -
                                ${order.deliveryAddress.pincode}

                                <br>

                                <strong>
                                    Phone:
                                </strong>

                                ${order.deliveryAddress.mobile}

                            </div>

                            <p style="
                                margin-top:40px;
                                color:#888;
                                font-size:12px;
                                text-align:center;
                            ">
                                This is a generated invoice
                                for the CareBridge AI project.
                                <br>
                                For any inquiries, please
                                contact our support team.
                            </p>

                        </div>

                    </div>

                </body>
                </html>
            `;

            // --------------------------------------------------
            // LOGO PATH
            // --------------------------------------------------

            const logoPath =
                path.resolve(
                    __dirname,
                    "../../client/src/assets/images/child-care-bridge-logo.png"
                );

            // --------------------------------------------------
            // SEND EMAIL
            // --------------------------------------------------

            const info =
                await transporter.sendMail({
                    from:
                        `"CareBridge AI" <${process.env.EMAIL_USER}>`,

                    to,

                    subject:
                        `Invoice for CareBridge AI Order ${order.orderNumber}`,

                    html,

                    attachments: [
                        {
                            filename:
                                "logo.png",

                            path:
                                logoPath,

                            cid:
                                "logo",
                        },
                    ],
                });

            console.log(
                "INVOICE EMAIL SENT SUCCESSFULLY"
            );

            console.log(
                `Message ID: ${info.messageId}`
            );

            console.log(
                `Recipient: ${to}`
            );

            return true;

        } catch (error) {
            console.error(
                "SEND INVOICE EMAIL ERROR:",
                error
            );

            throw error;
        }
    };