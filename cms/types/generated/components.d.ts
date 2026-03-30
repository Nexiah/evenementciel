import type { Schema, Struct } from '@strapi/strapi';

export interface SectionGalerie extends Struct.ComponentSchema {
  collectionName: 'components_section_galerie';
  info: {
    displayName: 'Galerie';
    icon: 'picture';
  };
  attributes: {
    images: Schema.Attribute.Media<'images', true>;
    titre: Schema.Attribute.String;
  };
}

export interface SectionTexte extends Struct.ComponentSchema {
  collectionName: 'components_section_texte';
  info: {
    displayName: 'Texte';
    icon: 'align-left';
  };
  attributes: {
    contenu: Schema.Attribute.Blocks;
    titre: Schema.Attribute.String;
  };
}

declare module '@strapi/strapi' {
  export module Public {
    export interface ComponentSchemas {
      'section.galerie': SectionGalerie;
      'section.texte': SectionTexte;
    }
  }
}
