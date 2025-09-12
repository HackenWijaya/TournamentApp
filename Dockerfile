# Gunakan image Node.js resmi sebagai base image
FROM node:18-alpine

# Instal dependencies yang diperlukan untuk Prisma (jika menggunakan database)
RUN apk add --no-cache openssl

# Set working directory
WORKDIR /app

# Salin package.json dan package-lock.json (jika ada)
COPY package*.json ./

# Instal dependencies
RUN npm ci --only=production

# Salin seluruh kode aplikasi
COPY . .

# Generate Prisma client (jika menggunakan Prisma)
RUN npx prisma generate

# Build aplikasi Next.js
RUN npm run build

# Expose port yang digunakan oleh aplikasi
EXPOSE 3000

# Buat non-root user untuk keamanan
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001

# Ubah ownership dari semua file ke user nextjs
RUN chown -R nextjs:nodejs /app/.next
USER nextjs

# Mulai aplikasi
CMD ["npm", "start"]