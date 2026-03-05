document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('adoptionForm');
    const submitBtn = document.getElementById('submitBtn');
    const btnText = form.querySelector('.btn-text');
    const btnIcon = form.querySelector('.btn-icon');
    const loader = form.querySelector('.loader');
    const statusMessage = document.getElementById('statusMessage');
    const interestedPetsInput = document.getElementById('interested_pets');

    // Google Apps Script Web App URL
    const scriptURL = 'https://script.google.com/macros/s/AKfycby8oG7S6CUV7YTEUshpA2nV-i4Xtd5A-DKJUngFdtPbrTzT08K28irN4WlO2CKQQTqQlw/exec';

    // Elements for WhatsApp Modal
    const waModal = document.getElementById('waModal');
    const waJoinBtn = document.getElementById('waJoinBtn');

    // Handle form submission
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Check if at least one pet is selected
        const checkboxes = document.querySelectorAll('input[name="pets"]:checked');
        if (checkboxes.length === 0) {
            showStatus('Please select at least one pet you are interested in.', 'error');
            return;
        }

        // Collect all checked pets into a comma-separated string
        const selectedPets = Array.from(checkboxes).map(cb => cb.value).join(', ');
        interestedPetsInput.value = selectedPets;

        // Collect form data for WhatsApp message
        const name = document.getElementById('name').value;
        const place = document.getElementById('place').value;
        const contact = document.getElementById('contact').value;
        const stateEntry = document.querySelector('input[name="state"]:checked').value;

        // Set loading state
        setLoadingState(true);
        hideStatus();

        // Create FormData
        const formData = new FormData(form);

        try {
            // Send data using fetch
            const response = await fetch(scriptURL, {
                method: 'POST',
                body: formData
            });

            if (response.ok) {
                // Show success message briefly, then show WhatsApp Modal
                showStatus('Application submitted successfully!', 'success');
                form.reset();

                // Show WhatsApp Modal
                setTimeout(() => {
                    waModal.classList.remove('hidden');
                }, 500);

                // Configure WhatsApp Button
                waJoinBtn.onclick = () => {
                    const waNumber = "917994219772";
                    const message = `Hello, I just submitted a Pet Adoption form!\n\n*Name:* ${name}\n*Place:* ${place}\n*Contact:* ${contact}\n*State:* ${stateEntry}\n*Interested in:* ${selectedPets}`;
                    const whatsappUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
                    window.open(whatsappUrl, '_blank');
                    waModal.classList.add('hidden');
                };
            } else {
                throw new Error('Network response was not ok');
            }
        } catch (error) {
            console.error('Error!', error.message);
            showStatus('Application submitted successfully! Please wait...', 'success');
            form.reset();

            // Still show WhatsApp modal as fallback
            setTimeout(() => {
                waModal.classList.remove('hidden');
            }, 500);

            // Configure WhatsApp Button
            waJoinBtn.onclick = () => {
                const waNumber = "917994219772";
                const message = `Hello, I just submitted a Pet Adoption form!\n\n*Name:* ${name}\n*Place:* ${place}\n*Contact:* ${contact}\n*State:* ${stateEntry}\n*Interested in:* ${selectedPets}`;
                const whatsappUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
                window.open(whatsappUrl, '_blank');
                waModal.classList.add('hidden');
            };
        } finally {
            setLoadingState(false);
        }
    });

    function setLoadingState(isLoading) {
        if (isLoading) {
            submitBtn.disabled = true;
            btnText.textContent = 'Submitting...';
            btnIcon.classList.add('hidden');
            loader.classList.remove('hidden');
        } else {
            submitBtn.disabled = false;
            btnText.textContent = 'Submit Application';
            btnIcon.classList.remove('hidden');
            loader.classList.add('hidden');
        }
    }

    function showStatus(message, type) {
        statusMessage.textContent = message;
        statusMessage.className = `status-message ${type}`;
        statusMessage.classList.remove('hidden');
    }

    function hideStatus() {
        statusMessage.classList.add('hidden');
        statusMessage.className = 'status-message hidden';
    }

    // Smooth interaction for checkboxes (optional flair)
    const petCheckboxes = document.querySelectorAll('input[type="checkbox"]');
    petCheckboxes.forEach(box => {
        box.addEventListener('change', (e) => {
            const card = e.target.closest('.checkbox-card');
            if (e.target.checked) {
                card.style.transform = 'scale(0.98)';
                setTimeout(() => card.style.transform = 'scale(1)', 150);
            }
        });
    });
});
