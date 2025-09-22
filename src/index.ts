import express, { Express, Request, Response } from "express";
import { db } from "./db/db";
import { collections, products } from "./db/schema";
import { eq, sql } from "drizzle-orm";
import cors from 'cors';

const app: Express = express();
const port = process.env.PORT || 3000

app.use(cors())

app.get('/', (req: Request, res: Response) => {
  res.send('THIS IS A RESTRICTED ZONE')
});

app.get('/collections', async (req, res) => {
  try {
    const collections = await runQueryCollections();

    res.json(collections);

  } catch (error) {
      console.error('Failed to retrieve collections:', error);
      res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.get('/collections/:collectionID', async (req, res) => {
  try {
    const collection = await runQueryCollection(req.params.collectionID);

    res.json(collection);

  } catch (error) {
      console.error('Failed to retrieve collection:', error);
      res.status(500).json({ error: 'Internal Server Error' });
  }
})

app.get('/products', async (req, res) => {
  try {
    const products = await runQueryProducts();

    res.json(products);

  } catch (error) {
      console.error('Failed to retrieve products:', error);
      res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.get('/products/:productID', async (req, res) => {
  try {
    // Await the function to get the product data
    const product = await runQueryProduct(req.params.productID);

    // Send the products as a JSON response
    res.json(product);

  } catch (error) {
      // Handle any errors that occur during the database query
      console.error('Failed to retrieve product:', error);
      res.status(500).json({ error: 'Internal Server Error' });
  }
})

app.get("/:universalURL", (req, res) => {
  res.send("404 URL NOT FOUND");
});

const runQueryCollections = async () => {
  const result = await db.select().from(collections);

  return result;
};

const runQueryCollection = async (collectionID: string) => {
  const result1 = await db.select().from(collections).where(sql`${collections.id} = ${collectionID}`);
  const result2 = await db.select().from(products).where(sql`${products.productCollectionID} = ${collectionID}`);

  const firstResult1 = result1[0];
  const finalResult = { ...firstResult1, collectionProducts: result2}
  
  return finalResult;
};

const runQueryProducts = async () => {
  const result = await db
    .select({
      id: products.id,
      productName: products.productName,
      productImage: products.productImage,
      productIsPromoted: products.productIsPromoted,
      productCost: products.productCost,
      productDescription: products.productDescription,
      productRating: products.productRating,
      productCollectionID: products.productCollectionID,
      productCollectionName: collections.collectionName,
    })
    .from(products)
    .leftJoin(collections, eq(products.productCollectionID, collections.id));

  return result;
};

const runQueryProduct = async (productID: string) => {
  const result = await db
  .select({
    id: products.id,
    productName: products.productName,
    productImage: products.productImage,
    productIsPromoted: products.productIsPromoted,
    productCost: products.productCost,
    productDescription: products.productDescription,
    productRating: products.productRating,
    productCollectionID: products.productCollectionID,
    productCollectionName: collections.collectionName,
  })
  .from(products)
  .leftJoin(collections, eq(products.productCollectionID, collections.id))
  .where(sql`${products.id} = ${productID}`);

  return result;
};



app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
})