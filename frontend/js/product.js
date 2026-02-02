let products = [];
let categories = [];
let editingProductId = null;
let currentSort = { field: null, direction: 'asc' };
let uploadedImageUrl = null;

document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('dashboard.html')) {
        checkAuth();
        
        const userDisplay = document.getElementById('userDisplay');
        if (userDisplay) {
            userDisplay.textContent = getUsername();
        }
        
        loadProducts();
        loadCategories();
        
        document.addEventListener('click', function(event) {
            const dropdown = document.getElementById('dropdownMenu');
            const toggle = document.querySelector('.dropdown-toggle');
            if (dropdown && toggle && !toggle.contains(event.target) && !dropdown.contains(event.target)) {
                dropdown.classList.remove('show');
                toggle.classList.remove('active');
            }
        });
    }
});

function toggleDropdown() {
    const dropdown = document.getElementById('dropdownMenu');
    const toggle = document.querySelector('.dropdown-toggle');
    dropdown.classList.toggle('show');
    toggle.classList.toggle('active');
}

async function loadProducts() {
    try {
        products = await apiRequest('/products', 'GET');
        displayProducts(products);
    } catch (error) {
        console.error('Failed to load products:', error);
    }
}

async function loadCategories() {
    try {
        categories = await apiRequest('/categories', 'GET');
        const categoryFilter = document.getElementById('categoryFilter');
        if (categoryFilter) {
            categoryFilter.innerHTML = '<option value="">All Categories</option>';
            categories.forEach(cat => {
                const option = document.createElement('option');
                option.value = cat.id;
                option.textContent = cat.name;
                categoryFilter.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Failed to load categories:', error);
    }
}

function displayProducts(productList) {
    const table = document.getElementById('productsTable');
    if (!table) return;

    table.innerHTML = '';

    if (productList.length === 0) {
        table.innerHTML = '<tr><td colspan="7" style="text-align:center; padding: 40px; color: #6b6b6b;">No products found</td></tr>';
        return;
    }

    productList.forEach(product => {
        const row = document.createElement('tr');
        
        const stockBadge = product.stock < 10 ? 'badge-low' : 
                          product.stock < 50 ? 'badge-medium' : 'badge-high';
        
        const imageCell = product.imageUrl 
            ? `<img src="http://localhost:8080${product.imageUrl}" class="product-image" alt="${product.name}">` 
            : '<span style="color: #6b6b6b;">No image</span>';
        
        row.innerHTML = `
            <td>${product.sku}</td>
            <td>${product.name}</td>
            <td>${product.category ? product.category.name : 'N/A'}</td>
            <td>$${product.price.toFixed(2)}</td>
            <td><span class="badge ${stockBadge}">${product.stock}</span></td>
            <td>${imageCell}</td>
            <td>
                <button onclick="editProduct(${product.id})" class="btn btn-secondary">Edit</button>
                <button onclick="deleteProduct(${product.id})" class="btn btn-delete">Delete</button>
            </td>
        `;
        
        table.appendChild(row);
    });
}

function sortTable(field) {
    if (currentSort.field === field) {
        currentSort.direction = currentSort.direction === 'asc' ? 'desc' : 'asc';
    } else {
        currentSort.field = field;
        currentSort.direction = 'asc';
    }
    
    const sorted = [...products].sort((a, b) => {
        let aVal, bVal;
        
        if (field === 'category') {
            aVal = a.category ? a.category.name : '';
            bVal = b.category ? b.category.name : '';
        } else {
            aVal = a[field];
            bVal = b[field];
        }
        
        if (typeof aVal === 'string') {
            aVal = aVal.toLowerCase();
            bVal = bVal.toLowerCase();
        }
        
        if (currentSort.direction === 'asc') {
            return aVal > bVal ? 1 : -1;
        } else {
            return aVal < bVal ? 1 : -1;
        }
    });
    
    displayProducts(sorted);
}

function filterProducts() {
    const categoryId = document.getElementById('categoryFilter').value;
    const stockLevel = document.getElementById('stockFilter').value;
    
    let filtered = [...products];
    
    if (categoryId) {
        filtered = filtered.filter(p => p.category && p.category.id == categoryId);
    }
    
    if (stockLevel === 'low') {
        filtered = filtered.filter(p => p.stock < 10);
    } else if (stockLevel === 'medium') {
        filtered = filtered.filter(p => p.stock >= 10 && p.stock <= 50);
    } else if (stockLevel === 'high') {
        filtered = filtered.filter(p => p.stock > 50);
    }
    
    displayProducts(filtered);
}

async function uploadImage(file) {
    const formData = new FormData();
    formData.append('file', file);
    
    try {
        const response = await fetch('http://localhost:8080/api/files/upload', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${getToken()}`
            },
            body: formData
        });
        
        const result = await response.json();
        return result.url;
    } catch (error) {
        console.error('Failed to upload image:', error);
        throw error;
    }
}

function showProductForm(product = null) {
    editingProductId = product ? product.id : null;
    uploadedImageUrl = product ? product.imageUrl : null;
    
    const modalBody = document.getElementById('modalBody');
    modalBody.innerHTML = `
        <h3>${product ? 'Edit Product' : 'Add Product'}</h3>
        <form id="productForm">
            <div class="form-group">
                <input type="text" id="sku" placeholder="SKU" value="${product ? product.sku : ''}" required>
            </div>
            <div class="form-group">
                <input type="text" id="name" placeholder="Product Name" value="${product ? product.name : ''}" required>
            </div>
            <div class="form-group">
                <textarea id="description" placeholder="Description" rows="3">${product ? product.description || '' : ''}</textarea>
            </div>
            <div class="form-group">
                <input type="number" step="0.01" id="price" placeholder="Price" value="${product ? product.price : ''}" required>
            </div>
            <div class="form-group">
                <input type="number" id="stock" placeholder="Stock Quantity" value="${product ? product.stock : ''}" required>
            </div>
            <div class="form-group">
                <select id="categoryId">
                    <option value="">Select Category</option>
                    ${categories.map(cat => 
                        `<option value="${cat.id}" ${product && product.category && product.category.id === cat.id ? 'selected' : ''}>
                            ${cat.name}
                        </option>`
                    ).join('')}
                </select>
            </div>
            <div class="form-group">
                <div class="file-input-wrapper">
                    <label for="productImage" class="file-input-label">Choose Product Image</label>
                    <input type="file" id="productImage" accept="image/*" onchange="handleImageUpload(event)">
                </div>
                ${product && product.imageUrl ? `<img src="http://localhost:8080${product.imageUrl}" class="image-preview" id="imagePreview">` : '<img id="imagePreview" class="image-preview" style="display:none;">'}
            </div>
            <button type="submit" class="btn btn-primary">Save Product</button>
        </form>
    `;
    
    const modal = document.getElementById('modal');
    modal.style.display = 'flex';
    
    document.getElementById('productForm').addEventListener('submit', saveProduct);
}

async function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const preview = document.getElementById('imagePreview');
    preview.src = URL.createObjectURL(file);
    preview.style.display = 'block';
    
    try {
        uploadedImageUrl = await uploadImage(file);
    } catch (error) {
        alert('Failed to upload image');
    }
}

async function saveProduct(e) {
    e.preventDefault();
    
    const categoryId = document.getElementById('categoryId').value;
    
    const productData = {
        sku: document.getElementById('sku').value,
        name: document.getElementById('name').value,
        description: document.getElementById('description').value,
        price: parseFloat(document.getElementById('price').value),
        stock: parseInt(document.getElementById('stock').value),
        category: categoryId ? { id: parseInt(categoryId) } : null,
        imageUrl: uploadedImageUrl
    };

    console.log('Saving product:', productData);

    try {
        let result;
        if (editingProductId) {
            result = await apiRequest(`/products/${editingProductId}`, 'PUT', productData);
        } else {
            result = await apiRequest('/products', 'POST', productData);
        }
        
        console.log('Product saved:', result);
        uploadedImageUrl = null;
        closeModal();
        await loadProducts();
    } catch (error) {
        console.error('Failed to save product:', error);
        alert('Failed to save product: ' + error.message);
    }
}

async function editProduct(id) {
    try {
        const product = await apiRequest(`/products/${id}`, 'GET');
        showProductForm(product);
    } catch (error) {
        console.error('Failed to load product:', error);
    }
}

async function deleteProduct(id) {
    if (!confirm('Are you sure you want to delete this product?')) {
        return;
    }

    try {
        await apiRequest(`/products/${id}`, 'DELETE');
        loadProducts();
    } catch (error) {
        console.error('Failed to delete product:', error);
    }
}

async function searchProducts() {
    const searchTerm = document.getElementById('productSearch').value;
    
    if (!searchTerm) {
        loadProducts();
        return;
    }

    try {
        const results = await apiRequest(`/products/search?name=${searchTerm}`, 'GET');
        displayProducts(results);
    } catch (error) {
        console.error('Search failed:', error);
    }
}

function showTab(tabName) {
    const tabs = document.querySelectorAll('.tab-link');
    tabs.forEach(tab => tab.classList.remove('active'));
    
    event.target.classList.add('active');
    
    document.getElementById('productsTab').style.display = tabName === 'products' ? 'block' : 'none';
    document.getElementById('categoriesTab').style.display = tabName === 'categories' ? 'block' : 'none';
}

function closeModal() {
    const modal = document.getElementById('modal');
    modal.style.display = 'none';
    uploadedImageUrl = null;
}
