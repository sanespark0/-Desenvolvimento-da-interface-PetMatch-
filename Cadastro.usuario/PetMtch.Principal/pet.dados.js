// ============================================
// PETMATCH — BANCO DE DADOS
// ============================================

const dadosPets = {
  
  // ===== PERTO DE VOCÊ (Carrossel) =====
  recentes: [
    { 
      id: 1,
      nome: 'Luna', 
      raca: 'Golden Retriever', 
      idade: '2 anos', 
      cidade: 'São Paulo, SP', 
      genero: 'Fêmea', 
      distancia: 'A 1.5 km de distância',
      categoria: 'cao',
      favorito: false,
      img: 'img/Luna.jpg' 
    },
    { 
      id: 2,
      nome: 'Atenes', 
      raca: 'American Wirehair',
      idade: '1 ano', 
      cidade: 'São Paulo, SP', 
      genero: 'Fêmea', 
      distancia: 'A 1.5 km de distância',
      categoria: 'gato',
      favorito: false,
      img: 'img/Atenes.jpeg' 
    },
    { 
      id: 3,
      nome: 'Thor', 
      raca: 'Husky Siberiano',
      idade: '3 anos', 
      cidade: 'São Paulo, SP', 
      genero: 'Macho', 
      distancia: 'A 3.0 km de distância',
      categoria: 'cao',
      favorito: false,
      img: 'https://images.unsplash.com/photo-1605568427561-40dd23c2acea?w=500' // Imagem da internet temporária
    },
    { 
      id: 4,
      nome: 'Nala', 
      raca: 'Gato Persa',
      idade: '4 anos', 
      cidade: 'São Paulo, SP', 
      genero: 'Fêmea', 
      distancia: 'A 2.2 km de distância',
      categoria: 'gato',
      favorito: false,
      img: 'https://images.unsplash.com/photo-1513360371669-4adf3dd7dff8?w=500' // Imagem da internet temporária
    }
  ],

  // ===== ADICIONADOS RECENTEMENTE (Lista Vertical) =====
  adicionados: [
    { 
      id: 5,
      nome: 'Dudu', 
      raca: 'Frajola', 
      idade: '4 meses', 
      cidade: 'Centro, São Paulo', 
      categoria: 'gato',
      favorito: false,
      img: 'img/Dudu.jpg' 
    },
    { 
      id: 6,
      nome: 'Pipoca', 
      raca: 'Siamês', 
      idade: '1 ano', 
      cidade: 'Centro, São Paulo', 
      categoria: 'gato',
      favorito: false,
      img: 'img/pipoca.jpeg' 
    },
    { 
      id: 7,
      nome: 'Bolt', 
      raca: 'Border Collie', 
      idade: '1 ano', 
      cidade: 'Zona Sul, São Paulo', 
      categoria: 'cao',
      favorito: false,
      img: 'https://images.unsplash.com/photo-1505628346881-b72b27e84530?w=500' 
    },
    { 
      id: 8,
      nome: 'Mel', 
      raca: 'Coelho Mini Lop', 
      idade: '6 meses', 
      cidade: 'Zona Norte, São Paulo', 
      categoria: 'coelho',
      favorito: false,
      img: 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?w=500' 
    }
  ]
};