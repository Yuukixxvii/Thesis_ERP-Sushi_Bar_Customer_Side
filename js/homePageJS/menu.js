
document.addEventListener('alpine:init', () => {
    Alpine.data('categoryNav', () => ({
        activeCategory: 'featured',
    }));
});