package prog2.lab4_mail;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class Lab4MailApplication {

    public static void main(String[] args) {
        SpringApplication.run(Lab4MailApplication.class, args);
        System.out.println("hell");
        if("hell".contains("")){
            System.out.println("hello");
        }
    }

}
