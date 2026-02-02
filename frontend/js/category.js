let editingCategoryId = null;
let currentCategorySort = { field: null, direction: 'asc' };

async function loadCategories() {
    try {
        categories = await apiRequest('/categories', 'GET');
        displayCategories(categories);
        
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

function displayCategories(categoryList) {
    const table = document.getElementById('categoriesTable');
    if (!table) return;

    table.innerHTML = '';

    if (categoryList.length === 0) {
        table.innerHTML = '<tr><td colspan="3" style="text-align:center; padding: 40px; color: #6b6b6b;">No categories found</td></tr>';
        return;
    }

    categoryList.forEach(category => {
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td>${category.name}</td>
            <td>${category.description || 'N/A'}</td>
            <td>
                <button onclick="editCategory(${category.id})" class="btn btn-secondary">Edit</button>
                <button onclick="deleteCategory(${category.id})" class="btn btn-delete">Delete</button>
            </td>
        `;
        
        table.appendChild(row);
    });
}

function sortCategoryTable(field) {
    if (currentCategorySort.field === field) {
        currentCategorySort.direction = currentCategorySort.direction === 'asc' ? 'desc' : 'asc';
    } else {
        currentCategorySort.field = field;
        currentCategorySort.direction = 'asc';
    }
    
    const sorted = [...categories].sort((a, b) => {
        let aVal = a[field] || '';
        let bVal = b[field] || '';
        
        if (typeof aVal === 'string') {
            aVal = aVal.toLowerCase();
            bVal = bVal.toLowerCase();
        }
        
        if (currentCategorySort.direction === 'asc') {
            return aVal > bVal ? 1 : -1;
        } else {
            return aVal < bVal ? 1 : -1;
        }
    });
    
    displayCategories(sorted);
}

function showCategoryForm(category = null) {
    editingCategoryId = category ? category.id : null;
    
    const modalBody = document.getElementById('modalBody');
    modalBody.innerHTML = `
        <h3>${category ? 'Edit Category' : 'Add Category'}</h3>
        <form id="categoryForm">
            <div class="form-group">
                <input type="text" id="categoryName" placeholder="Category Name" value="${category ? category.name : ''}" required>
            </div>
            <div class="form-group">
                <textarea id="categoryDescription" placeholder="Description" rows="3">${category ? category.description || '' : ''}</textarea>
            </div>
            <button type="submit" class="btn btn-primary">Save Category</button>
        </form>
    `;
    
    const modal = document.getElementById('modal');
    modal.style.display = 'flex';
    
    document.getElementById('categoryForm').addEventListener('submit', saveCategory);
}

async function saveCategory(e) {
    e.preventDefault();
    
    const categoryData = {
        name: document.getElementById('categoryName').value,
        description: document.getElementById('categoryDescription').value
    };

    console.log('Saving category:', categoryData);

    try {
        let result;
        if (editingCategoryId) {
            result = await apiRequest(`/categories/${editingCategoryId}`, 'PUT', categoryData);
        } else {
            result = await apiRequest('/categories', 'POST', categoryData);
        }
        
        console.log('Category saved:', result);
        closeModal();
        await loadCategories();
        await loadProducts();
    } catch (error) {
        console.error('Failed to save category:', error);
        alert('Failed to save category: ' + error.message);
    }
}

async function editCategory(id) {
    try {
        const category = await apiRequest(`/categories/${id}`, 'GET');
        showCategoryForm(category);
    } catch (error) {
        console.error('Failed to load category:', error);
    }
}

async function deleteCategory(id) {
    if (!confirm('Are you sure you want to delete this category?')) {
        return;
    }

    try {
        await apiRequest(`/categories/${id}`, 'DELETE');
        loadCategories();
        loadProducts();
    } catch (error) {
        console.error('Failed to delete category:', error);
    }
}

async function searchCategories() {
    const searchTerm = document.getElementById('categorySearch').value;
    
    if (!searchTerm) {
        loadCategories();
        return;
    }

    try {
        const results = await apiRequest(`/categories/search?name=${searchTerm}`, 'GET');
        displayCategories(results);
    } catch (error) {
        console.error('Search failed:', error);
    }
}
