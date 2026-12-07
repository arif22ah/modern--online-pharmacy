 # MediCare BD — Full-Stack Online Pharmacy

A modern full-stack TypeScript online pharmacy modeled on MedEx & MedEasy Bangladesh, featuring **20,050+ medicines** across **37 disease categories**, bilingual (English/Bangla) clinical monographs, and Bangladesh payment gateway checkout.

## Features
- **20,050+ Medicines & 197 Generics**: Covers Emergency & Critical Care (Actilyse, Adrenalin, Clexane), Cardiology, Neurology, Oncology, Dermatology, ENT, Ophthalmology, Gynecology, Surgery, and more.
- **MedEx-Style Bilingual Monographs**: Indications, Pharmacology, Dosage, Interactions, Contraindications, Side Effects, Pregnancy & Lactation, Storage, and Alternate Brands comparison.
- **3D Studio Product Renders + Real Photo Upload**: Form-specific 3D packaging (box + blister pack, IV vials, syrups, inhalers, tubes, drops) with live local photo upload.
- **Persistent Cart & Checkout**: Server-side cart calculation, Rx validation, free delivery threshold (৳500+), and live 4-step order tracker.
- **Bangladesh Payment Methods**: Interactive gateway modal for **bKash, Nagad, Rocket, Visa/Mastercard, Internet Banking**, and **Cash on Delivery (COD)**.

## Tech Stack
- **Backend**: Node.js, Express, TypeScript, Zod
- **Frontend**: Vite, TypeScript, HTML5, CSS3

## Local Setup

### 1. Backend
```bash
cd backend
npm install
npm run dev