// Crop Setup Management
class CropSetupManager {
    constructor() {
        this.crops = [];
        this.currentCrop = null;
        this.storageKey = 'agricultureCrops';
        
        this.initializeEventListeners();
        this.loadCropsFromStorage();
        this.displayCrops();
    }

    initializeEventListeners() {
        const form = document.getElementById('crop-form');
        const dimensionModeRadios = document.querySelectorAll('input[name="dimension-mode"]');
        const lengthInput = document.getElementById('length');
        const widthInput = document.getElementById('width');
        const depthInput = document.getElementById('depth');
        const notesTextarea = document.getElementById('notes');
        const presetSizeSelect = document.getElementById('preset-size');

        // Form submission
        form.addEventListener('submit', (e) => this.handleFormSubmit(e));

        // Dimension mode toggle
        dimensionModeRadios.forEach(radio => {
            radio.addEventListener('change', (e) => this.toggleDimensionMode(e.target.value));
        });

        // Calculate area on dimension change
        [lengthInput, widthInput].forEach(input => {
            input.addEventListener('input', () => this.calculateArea());
        });

        // Character counter for notes
        notesTextarea.addEventListener('input', (e) => {
            const count = e.target.value.length;
            document.getElementById('char-count').textContent = `${count}/500`;
        });

        // Preset size selection
        presetSizeSelect.addEventListener('change', (e) => this.handlePresetSize(e.target.value));
    }

    toggleDimensionMode(mode) {
        const presetDiv = document.getElementById('preset-dimensions');
        const manualDiv = document.getElementById('manual-dimensions');

        if (mode === 'preset') {
            presetDiv.classList.add('active');
            manualDiv.classList.remove('active');
        } else {
            presetDiv.classList.remove('active');
            manualDiv.classList.add('active');
        }
    }

    handlePresetSize(size) {
        const dimensions = {
            small: { length: 2, width: 1, depth: 0.3 },
            medium: { length: 4, width: 2, depth: 0.3 },
            large: { length: 6, width: 3, depth: 0.3 },
            xlarge: { length: 10, width: 5, depth: 0.3 }
        };

        if (dimensions[size]) {
            const dim = dimensions[size];
            document.getElementById('length').value = dim.length;
            document.getElementById('width').value = dim.width;
            document.getElementById('depth').value = dim.depth;
            this.calculateArea();
        }
    }

    calculateArea() {
        const length = parseFloat(document.getElementById('length').value) || 0;
        const width = parseFloat(document.getElementById('width').value) || 0;

        if (length > 0 && width > 0) {
            const area = (length * width).toFixed(2);
            document.getElementById('area-display').textContent = `Area: ${area} m²`;
        } else {
            document.getElementById('area-display').textContent = '';
        }
    }

    handleFormSubmit(e) {
        e.preventDefault();

        const bedName = document.getElementById('bed-name').value.trim();
        const cropType = document.getElementById('crop-type').value;
        const dimensionMode = document.querySelector('input[name="dimension-mode"]:checked').value;
        const notes = document.getElementById('notes').value.trim();

        // Validate inputs
        if (!bedName) {
            this.showError('Please enter a bed name');
            return;
        }

        if (!cropType) {
            this.showError('Please select a crop type');
            return;
        }

        let dimensions = {};

        if (dimensionMode === 'preset') {
            const presetSize = document.getElementById('preset-size').value;
            if (!presetSize) {
                this.showError('Please select a preset size');
                return;
            }
            const presetDims = {
                small: { length: 2, width: 1, depth: 0.3 },
                medium: { length: 4, width: 2, depth: 0.3 },
                large: { length: 6, width: 3, depth: 0.3 },
                xlarge: { length: 10, width: 5, depth: 0.3 }
            };
            dimensions = presetDims[presetSize];
        } else {
            const length = parseFloat(document.getElementById('length').value);
            const width = parseFloat(document.getElementById('width').value);
            const depth = parseFloat(document.getElementById('depth').value);

            if (!length || !width || !depth) {
                this.showError('Please enter all dimensions');
                return;
            }

            dimensions = { length, width, depth };
        }

        // Create crop object
        const crop = {
            id: Date.now(),
            bedName,
            cropType,
            dimensions,
            notes,
            dateCreated: new Date().toLocaleString(),
            isActive: false
        };

        // Add to crops array
        this.crops.push(crop);
        this.saveCropsToStorage();
        this.displayCrops();
        this.showSuccess(`✓ Crop bed "${bedName}" created successfully!`);

        // Reset form
        document.getElementById('crop-form').reset();
        document.getElementById('preset-size').value = '';
        document.getElementById('area-display').textContent = '';
        document.getElementById('char-count').textContent = '0/500';
    }

    displayCrops() {
        const cropsList = document.getElementById('crops-list');

        if (this.crops.length === 0) {
            cropsList.innerHTML = '<p class="no-crops">No crop beds configured yet.</p>';
            return;
        }

        cropsList.innerHTML = '';

        this.crops.forEach(crop => {
            const cropElement = document.createElement('div');
            cropElement.className = 'crop-item';

            const area = (crop.dimensions.length * crop.dimensions.width).toFixed(2);

            cropElement.innerHTML = `
                <div class="crop-header">
                    <div class="crop-name">${this.escapeHtml(crop.bedName)}</div>
                    <span class="crop-type">${this.getCropTypeLabel(crop.cropType)}</span>
                </div>
                <div class="crop-details">
                    <div class="crop-detail">
                        <span class="crop-detail-label">Dimensions</span>
                        <span class="crop-detail-value">${crop.dimensions.length}m × ${crop.dimensions.width}m × ${crop.dimensions.depth}m</span>
                    </div>
                    <div class="crop-detail">
                        <span class="crop-detail-label">Area</span>
                        <span class="crop-detail-value">${area} m²</span>
                    </div>
                    <div class="crop-detail">
                        <span class="crop-detail-label">Date Created</span>
                        <span class="crop-detail-value">${crop.dateCreated}</span>
                    </div>
                    ${crop.notes ? `
                    <div class="crop-detail">
                        <span class="crop-detail-label">Notes</span>
                        <span class="crop-detail-value">${this.escapeHtml(crop.notes.substring(0, 50))}${crop.notes.length > 50 ? '...' : ''}</span>
                    </div>
                    ` : ''}
                </div>
                <div class="crop-actions">
                    <button class="btn-select" onclick="cropManager.selectCrop(${crop.id})">Select for Monitoring</button>
                    <button class="btn-delete" onclick="cropManager.deleteCrop(${crop.id})">Delete</button>
                </div>
            `;

            cropsList.appendChild(cropElement);
        });
    }

    selectCrop(cropId) {
        this.crops.forEach(crop => {
            crop.isActive = (crop.id === cropId);
        });

        this.saveCropsToStorage();
        this.currentCrop = this.crops.find(c => c.id === cropId);
        
        const selectedCrop = this.crops.find(c => c.id === cropId);
        if (selectedCrop) {
            localStorage.setItem('currentCrop', JSON.stringify(selectedCrop));
            this.showSuccess(`✓ Now monitoring "${selectedCrop.bedName}"`);
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        }
    }

    deleteCrop(cropId) {
        const crop = this.crops.find(c => c.id === cropId);
        if (crop && confirm(`Are you sure you want to delete "${crop.bedName}"?`)) {
            this.crops = this.crops.filter(c => c.id !== cropId);
            this.saveCropsToStorage();
            this.displayCrops();
            this.showSuccess('✓ Crop bed deleted successfully');
        }
    }

    saveCropsToStorage() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.crops));
    }

    loadCropsFromStorage() {
        const stored = localStorage.getItem(this.storageKey);
        if (stored) {
            try {
                this.crops = JSON.parse(stored);
            } catch (error) {
                console.error('Error loading crops:', error);
                this.crops = [];
            }
        }
    }

    getCropTypeLabel(type) {
        const labels = {
            tomato: '🍅 Tomato',
            cucumber: '🥒 Cucumber',
            pepper: '🌶️ Pepper',
            lettuce: '🥬 Lettuce',
            spinach: '🥬 Spinach',
            carrot: '🥕 Carrot',
            onion: '🧅 Onion',
            cabbage: '🥬 Cabbage',
            strawberry: '🍓 Strawberry',
            melon: '🍈 Melon',
            watermelon: '🍉 Watermelon',
            grape: '🍇 Grape',
            wheat: '🌾 Wheat',
            rice: '🍚 Rice',
            maize: '🌽 Maize',
            barley: '🌾 Barley',
            basil: '🌿 Basil',
            mint: '🌿 Mint',
            parsley: '🌿 Parsley',
            thyme: '🌿 Thyme',
            other: '🌱 Other'
        };
        return labels[type] || type;
    }

    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }

    showSuccess(message) {
        this.showMessage(message, 'success-message');
    }

    showError(message) {
        this.showMessage(message, 'error-message');
    }

    showMessage(message, className) {
        // Remove existing messages
        const existing = document.querySelector('.success-message, .error-message');
        if (existing) existing.remove();

        const messageDiv = document.createElement('div');
        messageDiv.className = className;
        messageDiv.textContent = message;

        const formGroup = document.querySelector('.form-group');
        formGroup.parentNode.insertBefore(messageDiv, formGroup);

        // Auto remove after 5 seconds
        setTimeout(() => messageDiv.remove(), 5000);
    }
}

// Initialize on page load
let cropManager;

window.addEventListener('load', () => {
    cropManager = new CropSetupManager();
});
