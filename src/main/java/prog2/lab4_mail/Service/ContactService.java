package prog2.lab4_mail.Service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import prog2.lab4_mail.entity.Contact;
import prog2.lab4_mail.entity.User;
import prog2.lab4_mail.repository.ContactRepository;
import prog2.lab4_mail.repository.UserRepository; // Assuming you have this

import java.util.List;

@Service
public class ContactService {

    @Autowired
    private ContactRepository contactRepository;

    @Autowired
    private UserRepository userRepository;

    // ADD CONTACT
    public Contact addContact(Long userId, Contact contact) {
        // Check that user exists
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        // Check if contact already exists
        if(contactRepository.existsByUser_UserIdAndEmail(userId, contact.getEmail())){
            throw new RuntimeException("This email is already in your contacts.");
        }
        // Add the new contact
        contact.setUser(user);
        return contactRepository.save(contact);
    }

    // GET ALL CONTACTS
    public List<Contact> getUserContacts(Long userId) {
        return contactRepository.findAllByUser_UserId(userId);
    }

    // UPDATE CONTACT
    public Contact updateContact(Long contactId, Contact contactDetails) {
        Contact contact = contactRepository.findById(contactId)
                .orElseThrow(() -> new RuntimeException("Contact not found"));
        contact.setFirstName(contactDetails.getFirstName());
        contact.setLastName(contactDetails.getLastName());
        contact.setEmail(contactDetails.getEmail());
        return contactRepository.save(contact);
    }

    // DELETE CONTACT
    public void deleteContact(Long contactId) {
        contactRepository.deleteById(contactId);
    }

    // SEARCH CONTACT
    public List<Contact> searchContacts(Long userId, String query) {
        return contactRepository.findAllByUser_UserId(userId).stream()
                .filter(c -> c.getEmail().contains(query) ||
                        c.getFirstName().contains(query) ||
                        c.getLastName().contains(query))
                .toList();
    }
}