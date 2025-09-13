# Usa una imagen base de Node.js ligera.
FROM node:20-alpine

# Establece el directorio de trabajo dentro del contenedor.
WORKDIR /usr/src/app

# Copia los archivos de configuración y dependencias.
# Esto es para optimizar la caché de Docker, instalando las dependencias solo si cambian.
COPY package*.json ./

# Instala las dependencias.
RUN npm install

# Copia todo el código fuente de tu aplicación al contenedor.
COPY . .

# Expone el puerto que usa tu API.
EXPOSE 3000

# Comando para iniciar la aplicación cuando el contenedor se ejecuta.
CMD [ "node", "app.js" ]