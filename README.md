# JavaGo

Download [ecj-3.26.0.jar](https://mvnrepository.com/artifact/org.eclipse.jdt/ecj/3.26.0) and place into the `javago` directory. **Note:** Must be version 3.26.0 for Java 8, to support Java 11 or 17, additional CheerpJ configuration is needed.

Then, in this directory, run the following powershell command...

```bash
docker run --rm -d --name javago -p 8080:80 -v "$(pwd):/usr/local/apache2/htdocs:rw" httpd:2.4
```

Finally, go to `localhost:8080`.