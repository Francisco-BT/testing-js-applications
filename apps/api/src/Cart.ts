export class Cart {
  items: string[] = [];

  addToCart(item: string) {
    this.items.push(item);
  }
}
