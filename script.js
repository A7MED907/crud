// Product Management System JavaScript

class ProductManager {
    constructor() {
        this.products = JSON.parse(localStorage.getItem('products')) || [];
        this.editingProductId = null;
        this.init();
    }

    init() {
        this.bindEvents();
        this.displayProducts();
        this.updateCategoryFilter();
    }

    bindEvents() {
        // Form submission
        document.getElementById('productForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleFormSubmit();
        });

        // Edit form submission
        document.getElementById('editForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleEditSubmit();
        });

        // Search functionality
        document.getElementById('searchInput').addEventListener('input', () => {
            this.filterProducts();
        });

        document.getElementById('categoryFilter').addEventListener('change', () => {
            this.filterProducts();
        });

        document.getElementById('clearSearch').addEventListener('click', () => {
            this.clearSearch();
        });

        // Modal events
        document.querySelector('.close').addEventListener('click', () => {
            this.closeEditModal();
        });

        window.addEventListener('click', (e) => {
            if (e.target === document.getElementById('editModal')) {
                this.closeEditModal();
            }
        });

        // Cancel edit button
        document.getElementById('cancelEdit').addEventListener('click', () => {
            this.cancelEdit();
        });
    }

    validateForm(formData) {
        const errors = {};
        
        // Name validation
        if (!formData.name || formData.name.trim().length < 2) {
            errors.name = 'Product name must be at least 2 characters long';
        }

        // Price validation
        if (!formData.price || parseFloat(formData.price) <= 0) {
            errors.price = 'Price must be a positive number';
        }

        // Category validation
        if (!formData.category || formData.category.trim().length < 2) {
            errors.category = 'Category must be at least 2 characters long';
        }

        // Description validation
        if (!formData.description || formData.description.trim().length < 10) {
            errors.description = 'Description must be at least 10 characters long';
        }

        // Image validation (only for new products)
        if (!this.editingProductId && !formData.image) {
            errors.image = 'Please select an image for the product';
        }

        return errors;
    }

    showErrors(errors) {
        // Clear previous errors
        document.querySelectorAll('.error-message').forEach(error => {
            error.classList.remove('show');
        });

        // Show new errors
        Object.keys(errors).forEach(field => {
            const errorElement = document.getElementById(`${field}Error`);
            if (errorElement) {
                errorElement.textContent = errors[field];
                errorElement.classList.add('show');
            }
        });
    }

    handleFormSubmit() {
        const form = document.getElementById('productForm');
        const formData = new FormData(form);
        
        const productData = {
            name: formData.get('productName').trim(),
            price: formData.get('productPrice'),
            category: formData.get('productCategory').trim(),
            description: formData.get('productDescription').trim(),
            image: formData.get('productImage')
        };

        const errors = this.validateForm(productData);
        
        if (Object.keys(errors).length > 0) {
            this.showErrors(errors);
            return;
        }

        // Clear errors
        this.showErrors({});

        if (this.editingProductId) {
            this.updateProduct(productData);
        } else {
            this.addProduct(productData);
        }
    }

    addProduct(productData) {
        const product = {
            id: Date.now().toString(),
            name: productData.name,
            price: parseFloat(productData.price),
            category: productData.category,
            description: productData.description,
            image: null,
            createdAt: new Date().toISOString()
        };

        // Handle image
        if (productData.image && productData.image.size > 0) {
            const reader = new FileReader();
            reader.onload = (e) => {
                product.image = e.target.result;
                this.saveProduct(product);
            };
            reader.readAsDataURL(productData.image);
        } else {
            this.saveProduct(product);
        }
    }

    saveProduct(product) {
        this.products.push(product);
        this.saveToStorage();
        this.displayProducts();
        this.updateCategoryFilter();
        this.resetForm();
        
        // Add animation to new product
        setTimeout(() => {
            const newCard = document.querySelector(`[data-product-id="${product.id}"]`);
            if (newCard) {
                newCard.classList.add('new');
            }
        }, 100);
    }

    updateProduct(productData) {
        const productIndex = this.products.findIndex(p => p.id === this.editingProductId);
        if (productIndex === -1) return;

        const product = this.products[productIndex];
        product.name = productData.name;
        product.price = parseFloat(productData.price);
        product.category = productData.category;
        product.description = productData.description;
        product.updatedAt = new Date().toISOString();

        // Handle image update
        if (productData.image && productData.image.size > 0) {
            const reader = new FileReader();
            reader.onload = (e) => {
                product.image = e.target.result;
                this.finishUpdate();
            };
            reader.readAsDataURL(productData.image);
        } else {
            this.finishUpdate();
        }
    }

    finishUpdate() {
        this.saveToStorage();
        this.displayProducts();
        this.updateCategoryFilter();
        this.resetForm();
        this.editingProductId = null;
    }

    deleteProduct(productId) {
        if (confirm('Are you sure you want to delete this product?')) {
            this.products = this.products.filter(p => p.id !== productId);
            this.saveToStorage();
            this.displayProducts();
            this.updateCategoryFilter();
        }
    }

    editProduct(productId) {
        const product = this.products.find(p => p.id === productId);
        if (!product) return;

        document.getElementById('editProductId').value = product.id;
        document.getElementById('editProductName').value = product.name;
        document.getElementById('editProductPrice').value = product.price;
        document.getElementById('editProductCategory').value = product.category;
        document.getElementById('editProductDescription').value = product.description;

        document.getElementById('editModal').style.display = 'block';
    }

    handleEditSubmit() {
        const form = document.getElementById('editForm');
        const formData = new FormData(form);
        
        const productData = {
            name: formData.get('editProductName') ? formData.get('editProductName').trim() : '',
            price: formData.get('editProductPrice'),
            category: formData.get('editProductCategory') ? formData.get('editProductCategory').trim() : '',
            description: formData.get('editProductDescription') ? formData.get('editProductDescription').trim() : '',
            image: formData.get('editProductImage')
        };

        // Simple validation for edit form
        if (!productData.name || !productData.price || !productData.category || !productData.description) {
            alert('Please fill in all required fields');
            return;
        }

        const productId = document.getElementById('editProductId').value;
        const productIndex = this.products.findIndex(p => p.id === productId);
        if (productIndex === -1) return;

        const product = this.products[productIndex];
        product.name = productData.name;
        product.price = parseFloat(productData.price);
        product.category = productData.category;
        product.description = productData.description;
        product.updatedAt = new Date().toISOString();

        // Handle image update
        if (productData.image && productData.image.size > 0) {
            const reader = new FileReader();
            reader.onload = (e) => {
                product.image = e.target.result;
                this.finishEditUpdate();
            };
            reader.readAsDataURL(productData.image);
        } else {
            this.finishEditUpdate();
        }
    }

    finishEditUpdate() {
        this.saveToStorage();
        this.displayProducts();
        this.updateCategoryFilter();
        this.closeEditModal();
    }

    closeEditModal() {
        document.getElementById('editModal').style.display = 'none';
        document.getElementById('editForm').reset();
    }

    displayProducts(productsToShow = null) {
        const container = document.getElementById('productsContainer');
        const noProductsMsg = document.getElementById('noProducts');
        const products = productsToShow || this.products;

        if (products.length === 0) {
            container.innerHTML = '';
            noProductsMsg.style.display = 'block';
            return;
        }

        noProductsMsg.style.display = 'none';
        
        container.innerHTML = products.map((product, index) => `
            <div class="product-card" data-product-id="${product.id}">
                ${product.image ? 
                    `<img src="${product.image}" alt="${product.name}" class="product-image">` :
                    `<div class="product-image" style="display: flex; align-items: center; justify-content: center; background: #f0f0f0; color: #999;">No Image</div>`
                }
                <div class="product-info">
                    <div class="product-index">Index: ${index + 1}</div>
                    <div class="product-name">Product Name: ${product.name}</div>
                    <div class="product-price">Price: $${product.price.toFixed(2)}</div>
                    <div class="product-category">Category: ${product.category}</div>
                    <div class="product-description">Description: ${product.description}</div>
                    <div class="product-actions">
                        <button class="btn btn-update" onclick="productManager.editProduct('${product.id}')">
                            Update ✏️
                        </button>
                        <button class="btn btn-delete" onclick="productManager.deleteProduct('${product.id}')">
                            Delete 🗑️
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    filterProducts() {
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();
        const categoryFilter = document.getElementById('categoryFilter').value;

        let filteredProducts = this.products;

        // Filter by search term
        if (searchTerm) {
            filteredProducts = filteredProducts.filter(product =>
                product.name.toLowerCase().includes(searchTerm) ||
                product.category.toLowerCase().includes(searchTerm) ||
                product.description.toLowerCase().includes(searchTerm)
            );
        }

        // Filter by category
        if (categoryFilter) {
            filteredProducts = filteredProducts.filter(product =>
                product.category === categoryFilter
            );
        }

        this.displayProducts(filteredProducts);
    }

    clearSearch() {
        document.getElementById('searchInput').value = '';
        document.getElementById('categoryFilter').value = '';
        this.displayProducts();
    }

    updateCategoryFilter() {
        const categoryFilter = document.getElementById('categoryFilter');
        const categories = [...new Set(this.products.map(p => p.category))];
        
        // Keep the current selection
        const currentValue = categoryFilter.value;
        
        categoryFilter.innerHTML = '<option value="">All Categories</option>';
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            if (category === currentValue) {
                option.selected = true;
            }
            categoryFilter.appendChild(option);
        });
    }

    resetForm() {
        document.getElementById('productForm').reset();
        this.showErrors({});
        this.editingProductId = null;
        document.getElementById('cancelEdit').style.display = 'none';
        document.querySelector('.form-section h2').textContent = 'Add Product';
        document.querySelector('#productForm button[type="submit"]').textContent = 'Add Product';
    }

    cancelEdit() {
        this.resetForm();
    }

    saveToStorage() {
        localStorage.setItem('products', JSON.stringify(this.products));
    }
}

// Initialize the product manager when the page loads
let productManager;
document.addEventListener('DOMContentLoaded', () => {
    productManager = new ProductManager();
});

// Global functions for button clicks
window.closeEditModal = () => {
    productManager.closeEditModal();
};
