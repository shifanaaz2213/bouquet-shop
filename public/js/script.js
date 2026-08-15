let allProducts = [];

fetch("/api/products")
  .then(response => response.json())
  .then(products => {
    allProducts = products;

    const productList = document.getElementById("product-list");

    productList.innerHTML = "";

    products.forEach(product => {

      productList.innerHTML += `
        <div class="col-md-4 mb-4">
          <div class="product-card">

            <img src="/images/${product.image}" class="img-fluid" alt="${product.name}">

            <h4>${product.name}</h4>

            <p>${product.description}</p>

            <h5>₹${product.price}</h5>

<a href="/product/${product._id}" class="btn btn-pink">
  View Details
</a>

          </div>
        </div>
      `;

    });
document.getElementById("search").addEventListener("keyup", function () {

    const keyword = this.value.toLowerCase();

    const filtered = allProducts.filter(product =>
        product.name.toLowerCase().includes(keyword)
    );

    displayProducts(filtered);

});
  })
  .catch(error => console.log(error));