import {
  int, mysqlEnum, mysqlTable, uniqueIndex, varchar, serial, timestamp, tinyint
} from "drizzle-orm/mysql-core";
import { relations } from 'drizzle-orm/relations';

export const collections = mysqlTable('collections', {
  id: int("id").autoincrement().primaryKey(),
  collectionName: varchar("collection_name", {length: 100}).notNull(),
  collectionImage: varchar("collection_image", {length: 255}).notNull(),
  collectionIsPromoted: tinyint("collection_is_promoted").notNull(),
  collectionDescription: varchar("collection_description", {length: 255}).notNull(),
})

export const products = mysqlTable('products', {
  id: int("id").autoincrement().primaryKey(),
  productName: varchar("product_name", {length: 100}).notNull(),
  productImage: varchar("product_image", {length: 255}).notNull(),
  productIsPromoted: tinyint("product_is_promoted").notNull(),
  productCost: varchar("product_cost", {length: 10}).notNull(),
  productDescription: varchar("product_description", {length: 255}).notNull(),
  productRating: varchar("product_rating", {length: 3}).notNull(),
  productCollectionID: int("product_collection_id").references(() => collections.id)
})

export const collectionsRelations = relations(collections, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one }) => ({
  collection: one(collections, {
      fields: [products.id],
      references: [collections.id],
  }),
}));