const fs = require("fs");
const path = require("path");
const { presentes } = require("./presentes"); // Certifique-se de que o caminho está correto

// Função para gerar um nome de arquivo válido a partir de um título
const slugify = (str) => {
  str = str.replace(/^\s+|\s+$/g, ""); // Remove espaços do início/fim
  str = str.toLowerCase();
  const from = "ãáäâàéëèêìïíîòöôõùüúûñç·/_,:;";
  const to = "aaaaaeeeeiiiioooouuuunc---";
  for (let i = 0, l = from.length; i < l; i++) {
    str = str.replace(new RegExp(from.charAt(i), "g"), to.charAt(i));
  }
  str = str
    .replace(/[^a-z0-9 -]/g, "") // Remove caracteres inválidos
    .replace(/\s+/g, "-") // Substitui espaços por hífens
    .replace(/-+/g, "-"); // Remove hífens duplicados
  return str;
};

// Pasta de destino para as imagens
const publicDir = path.join(__dirname, "public", "presentes");

async function downloadImages() {
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }

  const updatedPresentes = [...presentes]; // Cria uma cópia para evitar mutação direta

  for (let i = 0; i < updatedPresentes.length; i++) {
    const item = updatedPresentes[i];

    // Verifica se a URL é externa
    if (item.imageUrl.startsWith("http")) {
      try {
        console.log(`Baixando imagem para: "${item.title}"`);
        const response = await fetch(item.imageUrl);
        const buffer = await response.arrayBuffer();

        const fileExtension = path
          .extname(new URL(item.imageUrl).pathname)
          .split("?")[0]; // Pega a extensão do arquivo, removendo parâmetros
        const newFileName = `${slugify(item.title)}${fileExtension || ".jpeg"}`;
        const newImagePath = path.join(publicDir, newFileName);

        fs.writeFileSync(newImagePath, Buffer.from(buffer));

        // Atualiza a URL para o caminho local
        item.imageUrl = `/presentes/${newFileName}`;
        console.log(`✅ Imagem salva em: ${item.imageUrl}`);
      } catch (error) {
        console.error(
          `❌ Falha ao baixar a imagem para "${item.title}":`,
          error
        );
      }
    }
  }

  // Agora, escreve o array atualizado de volta no arquivo de origem
  const fileContent = `
export type Presente = {
    id: number;
    title: string;
    price: number;
    imageUrl: string;
    categoria:
      | "Cozinha"
      | "Quarto"
      | "Eletrônicos"
      | "Experiências e Viagens"
      | "Organização"
      | "Humor e Brincadeiras"
      | "Lavanderia"
      | "Sala de Estar"
      | "Casa Inteligente"
      | "Eletrodomésticos"
      | "Banheiro"
      | "Sala de Jantar"
      | "Casa e Manutenção"
      | "Decoração"
      | "Lazer e Aventura"
      | "Entretenimento";
  };
  
  export const presentes: Presente[] = ${JSON.stringify(
    updatedPresentes,
    null,
    2
  )};
  `;

  fs.writeFileSync(path.join(__dirname, "presentes.ts"), fileContent, "utf-8"); // Altere 'presentes.ts' para o nome correto do seu arquivo
  console.log("\n✅ Script concluído! O arquivo de presentes foi atualizado.");
}

downloadImages();
